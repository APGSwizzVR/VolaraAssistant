const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('nick')
        .setDescription('Change a member\'s nickname.')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('The member.')
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('nickname')
                .setDescription('The new nickname. Leave empty to reset it.')
                .setRequired(false)
                .setMaxLength(32)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const nickname = interaction.options.getString('nickname');

        const member = await interaction.guild.members
            .fetch(user.id)
            .catch(() => null);

        if (!member) {
            return interaction.reply({
                content: '? That user is not in the server.',
                ephemeral: true
            });
        }

        if (!member.manageable) {
            return interaction.reply({
                content: '? I cannot change that member\'s nickname. Check the role hierarchy.',
                ephemeral: true
            });
        }

        if (
            member.roles.highest.position >= interaction.member.roles.highest.position &&
            interaction.guild.ownerId !== interaction.user.id
        ) {
            return interaction.reply({
                content: '? You cannot change the nickname of someone with an equal or higher role.',
                ephemeral: true
            });
        }

        try {
            await member.setNickname(
                nickname || null,
                `Changed by ${interaction.user.tag}`
            );

            await interaction.reply({
                content: nickname
                    ? `? ${user}'s nickname has been changed to **${nickname}**.`
                    : `? ${user}'s nickname has been reset.`
            });
        } catch (error) {
            console.error('Nickname error:', error);

            await interaction.reply({
                content: '? Failed to change that member\'s nickname.',
                ephemeral: true
            });
        }
    }
};