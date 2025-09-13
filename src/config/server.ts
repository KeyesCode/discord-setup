export const SERVER_SCAFFOLD = {
  name: "Ovation Community",
  system: {
    defaultNotifications: "ONLY_MENTIONS" as const,
    afkTimeout: 300,
  },
  roles: [
    {
      name: "Admin",
      color: 0xff4757,
      hoist: true,
      permissions: ["Administrator"],
    },
    {
      name: "Moderator",
      color: 0x70a1ff,
      hoist: true,
      permissions: [
        "ManageChannels",
        "KickMembers",
        "BanMembers",
        "ManageMessages",
        "MuteMembers",
      ],
    },
    {
      name: "Member",
      color: 0xffffff,
      hoist: false,
      permissions: [],
    },
  ],
  categories: [
    {
      name: "WELCOME",
      channels: [
        {
          name: "rules",
          type: "GUILD_TEXT",
          topic: "Read the rules before chatting.",
          slowmode: 0,
          isPrivate: false,
        },
        {
          name: "announcements",
          type: "GUILD_TEXT",
          topic: "Official updates only.",
          slowmode: 5,
          isPrivate: false,
        },
      ],
    },
    {
      name: "GENERAL",
      channels: [
        {
          name: "general",
          type: "GUILD_TEXT",
          topic: "Say hello!",
          slowmode: 0,
          isPrivate: false,
        },
        {
          name: "voice-chat",
          type: "GUILD_VOICE",
          isPrivate: false,
        },
      ],
    },
    {
      name: "STAFF",
      privateRole: "Moderator",
      channels: [
        {
          name: "staff-chat",
          type: "GUILD_TEXT",
          isPrivate: true,
        },
        {
          name: "mod-logs",
          type: "GUILD_TEXT",
          isPrivate: true,
        },
      ],
    },
  ],
  webhooks: [{ channel: "announcements", name: "AnnounceBot" }],
  emojis: [
    // { name: "rocket", url: "https://.../rocket.png" }
  ],
} as const;

export type ServerScaffold = typeof SERVER_SCAFFOLD;
