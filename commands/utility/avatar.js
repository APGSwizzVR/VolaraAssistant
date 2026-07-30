const {
    SlashCommandBuilder,
    EmbedBuilder
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('avatar')
        .setDescription('View a user's avatar.')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('The user whose avatar you want to view.')
                .setRequired(false)
        ),

    async execute(interaction) {
        const user = interaction.options.getUser('user') || interaction.user;

        const avatar = user.displayAvatarURL({
            size: 4096,
            extension: 'png'
        });

        const embed = new EmbedBuilder()
            .setTitle(`${user.username}'s Avatar`)
            .setImage(avatar)
            .setColor(0x5865F2)
            .setTimestamp();

        await interaction.reply({
            embeds: [embed]
        });
    }
};