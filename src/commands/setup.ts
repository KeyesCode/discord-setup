import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("setup")
  .setDescription(
    "Provision roles, channels, and permissions for this server."
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply({ ephemeral: true });

  try {
    const { applyServerScaffold } = await import("../lib/setup.js");
    const report = await applyServerScaffold(interaction.guild!);
    await interaction.editReply({ content: "Setup completed.\n" + report });
  } catch (error) {
    console.error("Setup command error:", error);
    await interaction.editReply({
      content: "❌ Error during setup. Check bot permissions and try again.",
    });
  }
}
