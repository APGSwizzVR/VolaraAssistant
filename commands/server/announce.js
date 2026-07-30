const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder,
    ChannelType
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('announce')
        .setDescription('Send an announcement embed.')
        .addChannelOption(option =>
            option
                .setName('channel')
                .setDescription('The channel to send the announcement to.')
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('title')
                .setDescription('Announcement title.')
                .setRequired(true)
                .setMaxLength(256)
        )
        .addStringOption(option =>
            option
                .setName('message')
                .setDescription('Announcement message.')
                .setRequired(true)
                .setMaxLength(4096)
        )
        .addStringOption(option =>
            option
                .setName('color')
                .setDescription('Hex colour, e.g. #5865F2.')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    async execute(interaction) {
        const channel = interaction.options.getChannel('channel');
        const title = interaction.options.getString('title');
        const message = interaction.options.getString('message');
        const colorInput = interaction.options.getString('color');

        let color = 0x5865F2;

        if (colorInput) {
            const cleanColor = colorInput.replace('#', '');

            if (!/^[0-9A-Fa-f]{6}$/.test(cleanColor)) {
                return interaction.reply({
                    content: '? Invalid colour. Use a format such as `#5865F2`.',
                    ephemeral: true
                });
            }

            color = parseInt(cleanColor, 16);
        }

        const embed = new EmbedBuilder()
            .setTitle(title)
            .setDescription(message)
            .setColor(color)
            .setFooter({
                text: `Posted by ${interaction.user.tag}`
            })
            .setTimestamp();

        try {
            const sentMessage = await channel.send({
                embeds: [embed]
            });

            await interaction.reply({
                content: `? Announcement sent to ${channel}.\nMessage ID: \`${sentMessage.id}\``,
                ephemeral: true
            });
        } catch (error) {
            console.error('Announcement error:', error);

            await interaction.reply({
                content: '? I could not send the announcement. Check my permissions in that channel.',
                ephemeral: true
            });
        }
    }
};