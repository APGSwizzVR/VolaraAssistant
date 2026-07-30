const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('lock')
        .setDescription('Lock the current channel.')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async execute(interaction) {
        try {
            await interaction.channel.permissionOverwrites.edit(
                interaction.guild.roles.everyone,
                {
                    SendMessages: false
                }
            );

            await interaction.reply({
                content: '?? This channel has been locked.'
            });
        } catch (error) {
            console.error('Lock error:', error);

            await interaction.reply({
                content: '? Failed to lock this channel.',
                ephemeral: true
            });
        }
    }
};