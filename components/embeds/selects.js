const {
    ActionRowBuilder,
    ChannelSelectMenuBuilder,
    RoleSelectMenuBuilder,
    ChannelType
} = require('discord.js');

function buildChannelSelect(userId, currentChannelId = null) {
    const select = new ChannelSelectMenuBuilder()
        .setCustomId(`embed:channel:${userId}`)
        .setPlaceholder(
            currentChannelId
                ? 'Change destination channel'
                : 'Select destination channel'
        )
        .setMinValues(1)
        .setMaxValues(1)
        .setChannelTypes(
            ChannelType.GuildText,
            ChannelType.GuildAnnouncement
        );

    return new ActionRowBuilder().addComponents(select);
}

function buildRolePicker(userId) {
    const select = new RoleSelectMenuBuilder()
        .setCustomId(`embed:rolepicker:${userId}`)
        .setPlaceholder('Select the roles for this dropdown')
        .setMinValues(1)
        .setMaxValues(25);

    return new ActionRowBuilder().addComponents(select);
}

function buildFinalRoleSelect(menuId, maxValues = 1) {
    const select = new RoleSelectMenuBuilder()
        .setCustomId(`roleassign:${menuId}`)
        .setPlaceholder('Select your role(s)')
        .setMinValues(1)
        .setMaxValues(Math.max(1, Math.min(maxValues, 25)));

    return new ActionRowBuilder().addComponents(select);
}

module.exports = {
    buildChannelSelect,
    buildRolePicker,
    buildFinalRoleSelect
};