const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Kick a member from the server.')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('The member to kick.')
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Reason for the kick.')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') || 'No reason provided.';

        if (user.id === interaction.user.id) {
            return interaction.reply({
                content: '? You cannot kick yourself.',
                ephemeral: true
            });
        }

        if (user.id === interaction.client.user.id) {
            return interaction.reply({
                content: '? I cannot kick myself.',
                ephemeral: true
            });
        }

        const member = await interaction.guild.members
            .fetch(user.id)
            .catch(() => null);

        if (!member) {
            return interaction.reply({
                content: '? That user is not in this server.',
                ephemeral: true
            });
        }

        if (!member.kickable) {
            return interaction.reply({
                content: '? I cannot kick this member. Check my role position and permissions.',
                ephemeral: true
            });
        }

        if (
            member.roles.highest.position >= interaction.member.roles.highest.position &&
            interaction.guild.ownerId !== interaction.user.id
        ) {
            return interaction.reply({
                content: '? You cannot kick someone with an equal or higher role than yours.',
                ephemeral: true
            });
        }

        try {
            await member.kick(reason);

            const embed = new EmbedBuilder()
                .setTitle('Member Kicked')
                .setColor(0xFEE75C)
                .addFields(
                    {
                        name: 'User',
                        value: `${user.tag} (<@${user.id}>)`,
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
            console.error('Kick error:', error);

            await interaction.reply({
                content: '? Failed to kick that member.',
                ephemeral: true
            });
        }
    }
};