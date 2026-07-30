const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const {
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    RoleSelectMenuBuilder
} = require('discord.js');

const roleMenusPath = path.join(
    __dirname,
    '../../storage/roleMenus.json'
);

/*
 * =========================
 * STORAGE
 * =========================
 */

function ensureStorage() {
    const directory = path.dirname(roleMenusPath);

    if (!fs.existsSync(directory)) {
        fs.mkdirSync(directory, {
            recursive: true
        });
    }

    if (!fs.existsSync(roleMenusPath)) {
        fs.writeFileSync(
            roleMenusPath,
            '{}'
        );
    }
}

function loadRoleMenus() {
    ensureStorage();

    try {
        return JSON.parse(
            fs.readFileSync(
                roleMenusPath,
                'utf8'
            )
        );
    } catch (error) {
        console.error(
            'Failed to load role menus:',
            error
        );

        return {};
    }
}

function saveRoleMenus(data) {
    ensureStorage();

    fs.writeFileSync(
        roleMenusPath,
        JSON.stringify(
            data,
            null,
            4
        )
    );
}

function createRoleMenu(
    guildId,
    channelId,
    roleIds
) {
    const menuId = crypto.randomUUID();

    const menus = loadRoleMenus();

    menus[menuId] = {
        guildId,
        channelId,
        roleIds,
        createdAt: Date.now()
    };

    saveRoleMenus(menus);

    return menuId;
}

function getRoleMenu(menuId) {
    const menus = loadRoleMenus();

    return menus[menuId] || null;
}

/*
 * =========================
 * URL
 * =========================
 */

function isValidUrl(value) {
    if (!value) {
        return false;
    }

    try {
        const url = new URL(value);

        return (
            url.protocol === 'http:' ||
            url.protocol === 'https:'
        );
    } catch {
        return false;
    }
}

/*
 * =========================
 * EMBEDS
 * =========================
 */

function buildBannerEmbed(block) {
    return new EmbedBuilder()
        .setImage(
            `attachment://${block.filename}`
        );
}

function buildNormalEmbed(block) {
    const embed = new EmbedBuilder();

    if (block.title) {
        embed.setTitle(
            block.title
        );
    }

    if (block.description) {
        embed.setDescription(
            block.description
        );
    }

    if (
        block.url &&
        isValidUrl(block.url)
    ) {
        embed.setURL(
            block.url
        );
    }

    if (
        block.imageUrl &&
        isValidUrl(block.imageUrl)
    ) {
        embed.setImage(
            block.imageUrl
        );
    }

    return embed;
}

/*
 * =========================
 * EMBED LIST
 * =========================
 */

function createEmbeds(blocks) {
    const embeds = [];

    for (const block of blocks) {
        if (block.type === 'banner') {
            embeds.push(
                buildBannerEmbed(
                    block
                )
            );

            continue;
        }

        if (block.type === 'embed') {
            embeds.push(
                buildNormalEmbed(
                    block
                )
            );
        }
    }

    return embeds;
}

/*
 * =========================
 * FILES
 * =========================
 */

function createAttachments(blocks) {
    return blocks
        .filter(
            block =>
                block.type === 'banner' &&
                block.url &&
                block.filename
        )
        .map(block => ({
            attachment: block.url,
            name: block.filename
        }));
}

/*
 * =========================
 * LINK BUTTONS
 * =========================
 */

function collectLinkButtons(
    blocks
) {
    const buttons = [];

    for (const block of blocks) {
        if (
            block.type !== 'embed' ||
            !Array.isArray(block.links)
        ) {
            continue;
        }

        for (
            const link of block.links
        ) {
            if (
                !link ||
                !link.label ||
                !isValidUrl(link.url)
            ) {
                continue;
            }

            buttons.push({
                label: link.label,
                url: link.url,
                embedId: block.id
            });
        }
    }

    return buttons;
}

/*
 * =========================
 * ROLE DROPDOWNS
 * =========================
 */

function createRoleComponents(
    guild,
    channelId,
    blocks
) {
    const roleBlocks =
        blocks.filter(
            block =>
                block.type ===
                'role_dropdown'
        );

    const rows = [];

    for (
        const block of roleBlocks
    ) {
        if (rows.length >= 5) {
            break;
        }

        const validRoles =
            guild.roles.cache
                .filter(
                    role =>
                        block.roleIds.includes(
                            role.id
                        )
                )
                .filter(
                    role =>
                        !role.managed
                )
                .filter(
                    role =>
                        role.id !== guild.id
                )
                .filter(
                    role =>
                        guild.members.me &&
                        role.position <
                        guild.members.me
                            .roles
                            .highest
                            .position
                );

        if (!validRoles.size) {
            continue;
        }

        const menuId =
            createRoleMenu(
                guild.id,
                channelId,
                [...validRoles.keys()]
            );

        const select =
            new RoleSelectMenuBuilder()
                .setCustomId(
                    `roleassign:${menuId}`
                )
                .setPlaceholder(
                    block.placeholder ||
                    'Select your role(s)'
                )
                .setMinValues(1)
                .setMaxValues(
                    Math.min(
                        validRoles.size,
                        25
                    )
                );

        rows.push(
            new ActionRowBuilder()
                .addComponents(
                    select
                )
        );
    }

    return rows;
}

/*
 * =========================
 * LINK BUTTON ROWS
 * =========================
 *
 * Discord allows max 5 buttons
 * per Action Row.
 */

function createLinkComponents(
    blocks
) {
    const links =
        collectLinkButtons(
            blocks
        );

    const rows = [];

    let currentRow = null;

    for (
        const link of links
    ) {
        if (
            rows.length >= 5
        ) {
            break;
        }

        if (
            !currentRow ||
            currentRow.components.length >= 5
        ) {
            currentRow =
                new ActionRowBuilder();

            rows.push(
                currentRow
            );
        }

        const button =
            new ButtonBuilder()
                .setLabel(
                    link.label
                )
                .setStyle(
                    ButtonStyle.Link
                )
                .setURL(
                    link.url
                );

        currentRow.addComponents(
            button
        );
    }

    return rows;
}

/*
 * =========================
 * FINAL COMPONENTS
 * =========================
 */

function createAllComponents(
    guild,
    channelId,
    blocks
) {
    const roleRows =
        createRoleComponents(
            guild,
            channelId,
            blocks
        );

    const linkRows =
        createLinkComponents(
            blocks
        );

    /*
     * Discord allows 5 total
     * action rows per message.
     *
     * Role rows get priority,
     * then link rows use whatever
     * rows remain.
     */
    const rows = [
        ...roleRows
    ];

    for (
        const row of linkRows
    ) {
        if (rows.length >= 5) {
            break;
        }

        rows.push(row);
    }

    return rows;
}

/*
 * =========================
 * SEND
 * =========================
 */

async function sendBlocks(
    channel,
    blocks
) {
    const visualBlocks =
        blocks.filter(
            block =>
                block.type === 'banner' ||
                block.type === 'embed'
        );

    const roleBlocks =
        blocks.filter(
            block =>
                block.type ===
                'role_dropdown'
        );

    const linkCount =
        blocks
            .filter(
                block =>
                    block.type ===
                    'embed'
            )
            .reduce(
                (
                    total,
                    block
                ) =>
                    total +
                    (
                        Array.isArray(
                            block.links
                        )
                            ? block.links.length
                            : 0
                    ),
                0
            );

    /*
     * Discord limit:
     * 10 embeds in one message.
     */
    if (
        visualBlocks.length > 10
    ) {
        throw new Error(
            'Maximum of 10 embeds per message.'
        );
    }

    /*
     * Maximum 25 link buttons
     * across 5 rows.
     */
    if (
        linkCount > 25
    ) {
        throw new Error(
            'Maximum of 25 link buttons per message.'
        );
    }

    /*
     * Role dropdowns use rows.
     */
    if (
        roleBlocks.length > 5
    ) {
        throw new Error(
            'Maximum of 5 role dropdowns per message.'
        );
    }

    const embeds =
        createEmbeds(
            visualBlocks
        );

    const files =
        createAttachments(
            visualBlocks
        );

    const components =
        createAllComponents(
            channel.guild,
            channel.id,
            blocks
        );

    /*
     * ONE MESSAGE.
     */
    return channel.send({
        embeds,
        files,
        components
    });
}

/*
 * =========================
 * PREVIEW
 * =========================
 */

async function previewBlocks(
    interaction,
    blocks
) {
    const visualBlocks =
        blocks.filter(
            block =>
                block.type === 'banner' ||
                block.type === 'embed'
        );

    if (
        visualBlocks.length > 10
    ) {
        throw new Error(
            'Maximum of 10 embeds per message.'
        );
    }

    const embeds =
        createEmbeds(
            visualBlocks
        );

    const files =
        createAttachments(
            visualBlocks
        );

    const components =
        createAllComponents(
            interaction.guild,
            interaction.channelId,
            blocks
        );

    /*
     * ONE PREVIEW MESSAGE.
     */
    return interaction.followUp({
        embeds,
        files,
        components,
        ephemeral: true
    });
}

module.exports = {
    sendBlocks,
    previewBlocks,
    getRoleMenu,
    createRoleMenu,
    isValidUrl,
    createEmbeds,
    createAttachments
};