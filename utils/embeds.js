const { EmbedBuilder } = require('discord.js');

const DEFAULT_COLOR = 0x5865F2;
const SUCCESS_COLOR = 0x57F287;
const WARNING_COLOR = 0xFEE75C;
const ERROR_COLOR = 0xED4245;

function createEmbed({
    title,
    description,
    color = DEFAULT_COLOR,
    footer,
    timestamp = true
} = {}) {
    const embed = new EmbedBuilder()
        .setColor(color);

    if (title) {
        embed.setTitle(title);
    }

    if (description) {
        embed.setDescription(description);
    }

    if (footer) {
        embed.setFooter({
            text: footer
        });
    }

    if (timestamp) {
        embed.setTimestamp();
    }

    return embed;
}

function successEmbed(title, description) {
    return createEmbed({
        title,
        description,
        color: SUCCESS_COLOR
    });
}

function warningEmbed(title, description) {
    return createEmbed({
        title,
        description,
        color: WARNING_COLOR
    });
}

function errorEmbed(title, description) {
    return createEmbed({
        title,
        description,
        color: ERROR_COLOR
    });
}

function moderationEmbed({
    title,
    user,
    moderator,
    reason,
    color = DEFAULT_COLOR,
    duration = null
}) {
    const embed = createEmbed({
        title,
        color
    });

    if (user) {
        embed.addFields({
            name: 'User',
            value: `${user.tag || user.username} (<@${user.id}>)`,
            inline: true
        });
    }

    if (moderator) {
        embed.addFields({
            name: 'Moderator',
            value: moderator.tag || moderator.username,
            inline: true
        });
    }

    if (duration) {
        embed.addFields({
            name: 'Duration',
            value: duration,
            inline: true
        });
    }

    embed.addFields({
        name: 'Reason',
        value: reason || 'No reason provided.'
    });

    return embed;
}

module.exports = {
    DEFAULT_COLOR,
    SUCCESS_COLOR,
    WARNING_COLOR,
    ERROR_COLOR,
    createEmbed,
    successEmbed,
    warningEmbed,
    errorEmbed,
    moderationEmbed
};