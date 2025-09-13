import "dotenv/config";
import { REST, Routes } from "@discordjs/rest";
import { APIApplicationCommand } from "discord-api-types/v10";
import * as Setup from "./commands/setup";

const commands: APIApplicationCommand[] = [Setup.data.toJSON() as any];

async function main() {
  const token = process.env.DISCORD_TOKEN!;
  const clientId = process.env.DISCORD_CLIENT_ID!;
  const guildId = process.env.GUILD_ID; // optional

  if (!token || !clientId) {
    console.error(
      "Missing required environment variables: DISCORD_TOKEN and DISCORD_CLIENT_ID"
    );
    process.exit(1);
  }

  const rest = new REST({ version: "10" }).setToken(token);

  try {
    if (guildId) {
      await rest.put(Routes.applicationGuildCommands(clientId, guildId), {
        body: commands,
      });
      console.log(`✅ Registered guild commands for guild ${guildId}`);
    } else {
      await rest.put(Routes.applicationCommands(clientId), { body: commands });
      console.log("✅ Registered global commands");
    }
  } catch (error) {
    console.error("❌ Failed to register commands:", error);
    process.exit(1);
  }
}

main().catch(console.error);
