const {
    SlashCommandBuilder,
    EmbedBuilder
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('userinfo')
        .setDescription('View information about a Discord user.')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('The user to inspect.')
                .setRequired(false)
        ),

    async execute(interaction) {
        const user = interaction.options.getUser('user') || interaction.user;

        const member = await interaction.guild.members
            .fetch(user.id)
            .catch(() => null);

        const embed = new EmbedBuilder()
            .setTitle('User Information')
            .setThumbnail(user.displayAvatarURL({ size: 1024 }))
            .setColor(0x5865F2)
            .addFields(
                {
                    name: 'Username',
                    value: user.username,
                    inline: true
                },
                {
                    name: 'Display Name',
                    value: member?.displayName || user.displayName,
                    inline: true
                },
                {
                    name: 'User ID',
                    value: user.id,
                    inline: true
                },
                {
                    name: 'Bot',
                    value: user.bot ? 'Yes' : 'No',
                    inline: true
                },
                {
                    name: 'Account Created',
                    value: `<t:${Math.floor(user.createdTimestamp / 1000)}:F>`,
                    inline: true
                },
                {
                    name: 'Joined Server',
                    value: member?.joinedTimestamp
                        ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>`
                        : 'Not available',
                    inline: true
                }
            )
            .setTimestamp();

        if (member) {
            const roles = member.roles.cache
                .filter(role => role.id !== interaction.guild.id)
                .sort((a, b) => b.position - a.position)
                .map(role => role.toString());

            embed.addFields({
                name: 'Roles',
                value: roles.length
                    ? roles.slice(0, 20).join(', ')
                    : 'No roles'
            });
        }

        await interaction.reply({
            embeds: [embed]
        });
    }
};