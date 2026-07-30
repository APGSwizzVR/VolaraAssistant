const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('slowmode')
        .setDescription('Set the slowmode for the current channel.')
        .addIntegerOption(option =>
            option
                .setName('seconds')
                .setDescription('Slowmode duration in seconds.')
                .setRequired(true)
                .setMinValue(0)
                .setMaxValue(21600)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async execute(interaction) {
        const seconds = interaction.options.getInteger('seconds');

        try {
            await interaction.channel.setRateLimitPerUser(
                seconds,
                `Changed by ${interaction.user.tag}`
            );

            await interaction.reply({
                content: seconds === 0
                    ? '? Slowmode has been disabled.'
                    : `? Slowmode set to **${seconds} second${seconds === 1 ? '' : 's'}**.`
            });
        } catch (error) {
            console.error('Slowmode error:', error);

            await interaction.reply({
                content: '? Failed to change slowmode.',
                ephemeral: true
            });
        }
    }
};