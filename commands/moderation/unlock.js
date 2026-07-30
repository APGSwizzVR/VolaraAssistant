const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unlock')
        .setDescription('Unlock the current channel.')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async execute(interaction) {
        try {
            await interaction.channel.permissionOverwrites.edit(
                interaction.guild.roles.everyone,
                {
                    SendMessages: null
                }
            );

            await interaction.reply({
                content: '?? This channel has been unlocked.'
            });
        } catch (error) {
            console.error('Unlock error:', error);

            await interaction.reply({
                content: '? Failed to unlock this channel.',
                ephemeral: true
            });
        }
    }
};