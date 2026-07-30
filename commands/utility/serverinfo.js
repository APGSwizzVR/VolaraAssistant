const {
    SlashCommandBuilder,
    EmbedBuilder
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('serverinfo')
        .setDescription('View information about the server.'),

    async execute(interaction) {
        const guild = interaction.guild;

        const owner = await guild.fetchOwner().catch(() => null);

        const textChannels = guild.channels.cache.filter(
            channel => channel.type === 0
        ).size;

        const voiceChannels = guild.channels.cache.filter(
            channel => channel.type === 2
        ).size;

        const categories = guild.channels.cache.filter(
            channel => channel.type === 4
        ).size;

        const roles = guild.roles.cache.size - 1;

        const embed = new EmbedBuilder()
            .setTitle('Server Information')
            .setThumbnail(guild.iconURL({ size: 1024 }))
            .setColor(0x5865F2)
            .addFields(
                {
                    name: 'Server Name',
                    value: guild.name,
                    inline: true
                },
                {
                    name: 'Server ID',
                    value: guild.id,
                    inline: true
                },
                {
                    name: 'Owner',
                    value: owner ? owner.user.tag : 'Unknown',
                    inline: true
                },
                {
                    name: 'Members',
                    value: `${guild.memberCount}`,
                    inline: true
                },
                {
                    name: 'Roles',
                    value: `${roles}`,
                    inline: true
                },
                {
                    name: 'Boost Level',
                    value: `${guild.premiumTier}`,
                    inline: true
                },
                {
                    name: 'Text Channels',
                    value: `${textChannels}`,
                    inline: true
                },
                {
                    name: 'Voice Channels',
                    value: `${voiceChannels}`,
                    inline: true
                },
                {
                    name: 'Categories',
                    value: `${categories}`,
                    inline: true
                },
                {
                    name: 'Created',
                    value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`
                }
            )
            .setTimestamp();

        await interaction.reply({
            embeds: [embed]
        });
    }
};