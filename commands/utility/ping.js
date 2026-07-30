const {
    SlashCommandBuilder,
    EmbedBuilder
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Check the bot latency.'),

    async execute(interaction) {
        const sent = await interaction.reply({
            content: 'Checking...',
            withResponse: true
        });

        const messageLatency =
            sent.resource?.message?.createdTimestamp
                ? sent.resource.message.createdTimestamp - interaction.createdTimestamp
                : Date.now() - interaction.createdTimestamp;

        const websocketLatency = interaction.client.ws.ping;

        const embed = new EmbedBuilder()
            .setTitle('Bot Status')
            .setColor(0x57F287)
            .addFields(
                {
                    name: 'WebSocket',
                    value: `${websocketLatency}ms`,
                    inline: true
                },
                {
                    name: 'Response',
                    value: `${messageLatency}ms`,
                    inline: true
                }
            )
            .setTimestamp();

        await interaction.editReply({
            content: '',
            embeds: [embed]
        });
    }
};