const {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require('discord.js');

function buildMainButtons(userId) {
    const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId(`embed:add_banner:${userId}`)
            .setLabel('Add Banner')
            .setStyle(ButtonStyle.Primary),

        new ButtonBuilder()
            .setCustomId(`embed:add_embed:${userId}`)
            .setLabel('Add Embed')
            .setStyle(ButtonStyle.Primary),

        new ButtonBuilder()
            .setCustomId(`embed:add_link:${userId}`)
            .setLabel('Add Link Button')
            .setStyle(ButtonStyle.Primary),

        new ButtonBuilder()
            .setCustomId(`embed:add_role:${userId}`)
            .setLabel('Add Role Dropdown')
            .setStyle(ButtonStyle.Secondary)
    );

    const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId(`embed:preview:${userId}`)
            .setLabel('Preview')
            .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
            .setCustomId(`embed:send:${userId}`)
            .setLabel('Send')
            .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
            .setCustomId(`embed:clear:${userId}`)
            .setLabel('Clear')
            .setStyle(ButtonStyle.Danger),

        new ButtonBuilder()
            .setCustomId(`embed:cancel:${userId}`)
            .setLabel('Cancel')
            .setStyle(ButtonStyle.Danger)
    );

    return [row1, row2];
}

module.exports = {
    buildMainButtons
};