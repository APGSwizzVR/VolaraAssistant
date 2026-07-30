const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Ban a member from the server.')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('The member to ban.')
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Reason for the ban.')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') || 'No reason provided.';

        if (user.id === interaction.user.id) {
            return interaction.reply({
                content: '? You cannot ban yourself.',
                ephemeral: true
            });
        }

        if (user.id === interaction.client.user.id) {
            return interaction.reply({
                content: '? I cannot ban myself.',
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

        if (!member.bannable) {
            return interaction.reply({
                content: '? I cannot ban this member. Check my role position and permissions.',
                ephemeral: true
            });
        }

        if (
            member.roles.highest.position >= interaction.member.roles.highest.position &&
            interaction.guild.ownerId !== interaction.user.id
        ) {
            return interaction.reply({
                content: '? You cannot ban someone with an equal or higher role than yours.',
                ephemeral: true
            });
        }

        try {
            await member.ban({ reason });

            const embed = new EmbedBuilder()
                .setTitle('Member Banned')
                .setColor(0xED4245)
                .addFields(
                    {
                        name: 'User',
                        value: `${user.tag} (<@${user.id}>)`,
                        inline: true
                    },
                    {
                        name: 'Moderator',
                        value: `${interaction.user.tag}`,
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
            console.error('Ban error:', error);

            await interaction.reply({
                content: '? Failed to ban that member.',
                ephemeral: true
            });
        }
    }
};