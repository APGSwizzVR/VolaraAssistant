const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unban')
        .setDescription('Unban a user.')
        .addStringOption(option =>
            option
                .setName('user')
                .setDescription('The user ID to unban.')
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Reason for the unban.')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

    async execute(interaction) {
        const userId = interaction.options.getString('user');
        const reason = interaction.options.getString('reason') || 'No reason provided.';

        if (!/^\d{17,20}$/.test(userId)) {
            return interaction.reply({
                content: '? Please provide a valid Discord user ID.',
                ephemeral: true
            });
        }

        try {
            const ban = await interaction.guild.bans
                .fetch(userId)
                .catch(() => null);

            if (!ban) {
                return interaction.reply({
                    content: '? That user is not currently banned.',
                    ephemeral: true
                });
            }

            await interaction.guild.members.unban(userId, reason);

            const embed = new EmbedBuilder()
                .setTitle('User Unbanned')
                .setColor(0x57F287)
                .addFields(
                    {
                        name: 'User',
                        value: `${ban.user.tag} (<@${userId}>)`,
                        inline: true
                    },
                    {
                        name: 'Moderator',
                        value: interaction.user.tag,
                        inline: true
                    },
                    {
                        name: 'Reason',
                        value: reason
                    }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        } catch (error) {
            console.error('Unban error:', error);

            await interaction.reply({
                content: '? Failed to unban that user.',
                ephemeral: true
            });
        }
    }
};