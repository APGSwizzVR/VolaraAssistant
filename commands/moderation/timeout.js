const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('timeout')
        .setDescription('Timeout a member.')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('The member to timeout.')
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option
                .setName('minutes')
                .setDescription('Timeout duration in minutes.')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(40320)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Reason for the timeout.')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const minutes = interaction.options.getInteger('minutes');
        const reason = interaction.options.getString('reason') || 'No reason provided.';

        if (user.id === interaction.user.id) {
            return interaction.reply({
                content: '? You cannot timeout yourself.',
                ephemeral: true
            });
        }

        if (user.id === interaction.client.user.id) {
            return interaction.reply({
                content: '? I cannot timeout myself.',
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

        if (!member.moderatable) {
            return interaction.reply({
                content: '? I cannot timeout this member.',
                ephemeral: true
            });
        }

        if (
            member.roles.highest.position >= interaction.member.roles.highest.position &&
            interaction.guild.ownerId !== interaction.user.id
        ) {
            return interaction.reply({
                content: '? You cannot timeout someone with an equal or higher role than yours.',
                ephemeral: true
            });
        }

        try {
            await member.timeout(minutes * 60 * 1000, reason);

            const embed = new EmbedBuilder()
                .setTitle('Member Timed Out')
                .setColor(0x5865F2)
                .addFields(
                    {
                        name: 'User',
                        value: `${user.tag} (<@${user.id}>)`,
                        inline: true
                    },
                    {
                        name: 'Duration',
                        value: `${minutes} minute${minutes === 1 ? '' : 's'}`,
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
            console.error('Timeout error:', error);

            await interaction.reply({
                content: '? Failed to timeout that member.',
                ephemeral: true
            });
        }
    }
};