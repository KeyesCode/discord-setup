import {
  CategoryChannel,
  ChannelType,
  Guild,
  OverwriteResolvable,
  PermissionFlagsBits,
  TextChannel,
  VoiceChannel,
} from "discord.js";
import { SERVER_SCAFFOLD } from "../config/server";

export async function applyServerScaffold(guild: Guild): Promise<string> {
  const report: string[] = [];

  // 1) Guild settings
  try {
    await guild.setDefaultMessageNotifications(
      SERVER_SCAFFOLD.system.defaultNotifications
    );
    await guild.setAFKTimeout(SERVER_SCAFFOLD.system.afkTimeout);
    report.push("• Updated guild system settings");
  } catch (e) {
    console.warn("Failed to update guild settings:", e);
    report.push(
      "• Skipped some guild settings (permissions or feature limits)"
    );
  }

  // 2) Roles (create or reuse)
  const roleByName = new Map<string, string>();
  for (const r of SERVER_SCAFFOLD.roles) {
    try {
      const existing = guild.roles.cache.find((x) => x.name === r.name);
      const perms =
        r.permissions?.reduce(
          (acc, p) => acc | (PermissionFlagsBits as any)[p],
          0n
        ) ?? 0n;

      const role =
        existing ??
        (await guild.roles.create({
          name: r.name,
          color: r.color,
          hoist: r.hoist,
          permissions: perms,
        }));

      roleByName.set(r.name, role.id);
      report.push(`${existing ? "↺" : "+"} role ${r.name}`);
    } catch (e) {
      console.warn(`Failed to create/update role ${r.name}:`, e);
      report.push(`• Skipped role ${r.name} (permissions or limits)`);
    }
  }

  // 3) Categories & Channels
  for (const cat of SERVER_SCAFFOLD.categories) {
    try {
      let category = guild.channels.cache.find(
        (c) => c.type === ChannelType.GuildCategory && c.name === cat.name
      ) as CategoryChannel | undefined;

      if (!category) {
        category = await guild.channels.create({
          name: cat.name,
          type: ChannelType.GuildCategory,
        });
        report.push(`+ category ${cat.name}`);
      } else {
        report.push(`↺ category ${cat.name}`);
      }

      // Set up category permissions for private categories
      const permissionOverwrites: OverwriteResolvable[] = [];
      if (cat.privateRole) {
        const roleId = roleByName.get(cat.privateRole);
        if (roleId) {
          permissionOverwrites.push({
            id: guild.roles.everyone,
            deny: [PermissionFlagsBits.ViewChannel],
          });
          permissionOverwrites.push({
            id: roleId,
            allow: [PermissionFlagsBits.ViewChannel],
          });
          await category.edit({ permissionOverwrites });
        }
      }

      // Create channels in category
      for (const ch of cat.channels) {
        try {
          const existing = category.children.cache.find(
            (x) => x.name === ch.name
          );
          if (existing) {
            report.push(`↺ channel #${ch.name}`);
            continue;
          }

          const channelConfig: any = {
            name: ch.name,
            type:
              ch.type === "GUILD_VOICE"
                ? ChannelType.GuildVoice
                : ChannelType.GuildText,
            parent: category,
            rateLimitPerUser: (ch as any).slowmode ?? 0,
          };

          // Add topic for text channels
          if (ch.type === "GUILD_TEXT" && (ch as any).topic) {
            channelConfig.topic = (ch as any).topic;
          }

          // Apply category permissions to private channels
          if (cat.privateRole && category.permissionOverwrites.cache.size > 0) {
            channelConfig.permissionOverwrites =
              category.permissionOverwrites.cache.map((o) => ({
                id: o.id,
                allow: o.allow,
                deny: o.deny,
              }));
          }

          const created = await guild.channels.create(channelConfig);
          const channelType =
            created.type === ChannelType.GuildVoice ? "🔊" : "#";
          report.push(`+ channel ${channelType}${ch.name}`);
        } catch (e) {
          console.warn(`Failed to create channel ${ch.name}:`, e);
          report.push(`• Skipped channel ${ch.name} (permissions or limits)`);
        }
      }
    } catch (e) {
      console.warn(`Failed to process category ${cat.name}:`, e);
      report.push(`• Skipped category ${cat.name} (permissions or limits)`);
    }
  }

  // 4) Webhooks
  for (const w of SERVER_SCAFFOLD.webhooks) {
    try {
      const target = guild.channels.cache.find(
        (c) => c.name === w.channel && c.type === ChannelType.GuildText
      ) as TextChannel | undefined;

      if (!target || !("createWebhook" in target)) {
        report.push(
          `• Skipped webhook ${w.name} (channel not found or not text channel)`
        );
        continue;
      }

      const hooks = await target.fetchWebhooks();
      const existing = hooks.find((h: any) => h.name === w.name);

      if (!existing) {
        await target.createWebhook({ name: w.name });
        report.push(`+ webhook ${w.name} in #${w.channel}`);
      } else {
        report.push(`↺ webhook ${w.name}`);
      }
    } catch (e) {
      console.warn(`Failed to create webhook ${w.name}:`, e);
      report.push(`• Skipped webhook ${w.name} (permissions or limits)`);
    }
  }

  // 5) Emojis (optional)
  for (const e of SERVER_SCAFFOLD.emojis) {
    try {
      const exists = guild.emojis.cache.find((x) => x.name === e.name);
      if (!exists) {
        await guild.emojis.create({ name: e.name, attachment: e.url });
        report.push(`+ emoji :${e.name}:`);
      } else {
        report.push(`↺ emoji :${e.name}:`);
      }
    } catch (e) {
      console.warn(`Failed to create emoji ${e.name}:`, e);
      report.push(`• Skipped emoji ${e.name} (permissions or limits)`);
    }
  }

  return report.join("\n");
}
