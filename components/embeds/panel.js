const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const {
    EmbedBuilder,
    MessageFlags,
    PermissionFlagsBits
} = require('discord.js');

const {
    buildMainButtons
} = require('./buttons');

const {
    buildBannerModal,
    buildEmbedModal,
    buildLinkModal
} = require('./modals');

const {
    buildChannelSelect,
    buildRolePicker
} = require('./selects');

const {
    sendBlocks,
    previewBlocks,
    getRoleMenu,
    isValidUrl
} = require('./renderer');

const sessionsPath = path.join(
    __dirname,
    '../../storage/embedSessions.json'
);

/*
 * =========================
 * STORAGE
 * =========================
 */

function ensureSessionsFile() {
    const directory =
        path.dirname(
            sessionsPath
        );

    if (
        !fs.existsSync(directory)
    ) {
        fs.mkdirSync(
            directory,
            {
                recursive: true
            }
        );
    }

    if (
        !fs.existsSync(
            sessionsPath
        )
    ) {
        fs.writeFileSync(
            sessionsPath,
            '{}'
        );
    }
}

function loadSessions() {
    ensureSessionsFile();

    try {
        return JSON.parse(
            fs.readFileSync(
                sessionsPath,
                'utf8'
            )
        );
    } catch {
        return {};
    }
}

function saveSessions(
    data
) {
    ensureSessionsFile();

    fs.writeFileSync(
        sessionsPath,
        JSON.stringify(
            data,
            null,
            4
        )
    );
}

function sessionKey(
    guildId,
    userId
) {
    return `${guildId}:${userId}`;
}

function createSession(
    guildId,
    userId
) {
    const sessions =
        loadSessions();

    const session = {
        guildId,
        userId,
        channelId: null,
        blocks: [],
        createdAt: Date.now()
    };

    sessions[
        sessionKey(
            guildId,
            userId
        )
    ] = session;

    saveSessions(
        sessions
    );

    return session;
}

function getSession(
    guildId,
    userId
) {
    const sessions =
        loadSessions();

    return (
        sessions[
            sessionKey(
                guildId,
                userId
            )
        ] || null
    );
}

function saveSession(
    session
) {
    const sessions =
        loadSessions();

    sessions[
        sessionKey(
            session.guildId,
            session.userId
        )
    ] = session;

    saveSessions(
        sessions
    );
}

function removeSession(
    guildId,
    userId
) {
    const sessions =
        loadSessions();

    delete sessions[
        sessionKey(
            guildId,
            userId
        )
    ];

    saveSessions(
        sessions
    );
}

/*
 * =========================
 * BLOCK HELPERS
 * =========================
 */

function visualCount(
    session
) {
    return session.blocks
        .filter(
            block =>
                block.type === 'banner' ||
                block.type === 'embed'
        )
        .length;
}

function roleCount(
    session
) {
    return session.blocks
        .filter(
            block =>
                block.type ===
                'role_dropdown'
        )
        .length;
}

function linkCount(
    session
) {
    return session.blocks
        .filter(
            block =>
                block.type === 'embed'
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
}

function embedBlocks(
    session
) {
    return session.blocks.filter(
        block =>
            block.type === 'embed'
    );
}

function blockName(
    block
) {
    switch (
        block.type
    ) {
        case 'banner':
            return 'Banner Image';

        case 'embed':
            return (
                `Embed${
                    Array.isArray(
                        block.links
                    ) &&
                    block.links.length
                        ? ` (${block.links.length} link button${block.links.length === 1 ? '' : 's'})`
                        : ''
                }`
            );

        case 'role_dropdown':
            return 'Role Dropdown';

        default:
            return 'Unknown';
    }
}

/*
 * =========================
 * PANEL EMBED
 * =========================
 */

function buildPanelEmbed(
    session
) {
    const embed =
        new EmbedBuilder()
            .setTitle(
                'Embed Builder'
            )
            .setDescription(
                'Create one complete Discord message using banners, embeds, link buttons and role dropdowns.'
            )
            .setColor(
                0x2B2D31
            );

    embed.addFields(
        {
            name: 'Destination',
            value:
                session.channelId
                    ? `<#${session.channelId}>`
                    : 'Not selected',
            inline: true
        },
        {
            name: 'Embeds',
            value:
                `${visualCount(session)}/10`,
            inline: true
        },
        {
            name: 'Links',
            value:
                `${linkCount(session)}/25`,
            inline: true
        },
        {
            name: 'Role Menus',
            value:
                `${roleCount(session)}/5`,
            inline: true
        }
    );

    if (
        session.blocks.length
    ) {
        const layout =
            session.blocks
                .map(
                    (
                        block,
                        index
                    ) =>
                        `**${index + 1}.** ${blockName(block)}`
                )
                .join('\n');

        embed.addFields({
            name:
                'Current Layout',
            value:
                layout.slice(
                    0,
                    1024
                )
        });
    } else {
        embed.addFields({
            name:
                'Current Layout',
            value:
                'No blocks added yet.'
        });
    }

    embed.setFooter({
        text:
            'Private staff panel'
    });

    return embed;
}

function buildPanelComponents(
    session,
    includeRolePicker = false
) {
    const components = [
        buildChannelSelect(
            session.userId,
            session.channelId
        ),
        ...buildMainButtons(
            session.userId
        )
    ];

    if (
        includeRolePicker
    ) {
        components.push(
            buildRolePicker(
                session.userId
            )
        );
    }

    return components;
}

/*
 * =========================
 * PRIVATE REPLY
 * =========================
 */

async function replyPrivate(
    interaction,
    content
) {
    const response = {
        content,
        flags:
            MessageFlags.Ephemeral
    };

    if (
        interaction.replied ||
        interaction.deferred
    ) {
        return interaction.followUp(
            response
        );
    }

    return interaction.reply(
        response
    );
}

/*
 * =========================
 * BUTTONS
 * =========================
 */

async function handleButton(
    interaction
) {
    const [
        ,
        action,
        userId
    ] =
        interaction.customId
            .split(':');

    if (
        interaction.user.id !==
        userId
    ) {
        return replyPrivate(
            interaction,
            '? This builder belongs to another staff member.'
        );
    }

    const session =
        getSession(
            interaction.guild.id,
            userId
        );

    if (!session) {
        return replyPrivate(
            interaction,
            '? This builder session expired. Run `/embed` again.'
        );
    }

    /*
     * BANNER
     */

    if (
        action === 'add_banner'
    ) {
        if (
            visualCount(
                session
            ) >= 10
        ) {
            return replyPrivate(
                interaction,
                '? You have reached Discord\'s 10-embed limit for one message.'
            );
        }

        try {
            return await interaction.showModal(
                buildBannerModal(
                    userId
                )
            );
        } catch (error) {
            console.error(
                'Banner modal error:',
                error
            );

            return replyPrivate(
                interaction,
                '? Discord rejected the banner modal. Make sure you are running discord.js 14.27.0 or newer.'
            );
        }
    }

    /*
     * EMBED
     */

    if (
        action === 'add_embed'
    ) {
        if (
            visualCount(
                session
            ) >= 10
        ) {
            return replyPrivate(
                interaction,
                '? You have reached Discord\'s 10-embed limit for one message.'
            );
        }

        try {
            return await interaction.showModal(
                buildEmbedModal(
                    userId
                )
            );
        } catch (error) {
            console.error(
                'Embed modal error:',
                error
            );

            return replyPrivate(
                interaction,
                '? Discord rejected the embed modal. Make sure you are running discord.js 14.27.0 or newer.'
            );
        }
    }

    /*
     * ADD LINK BUTTON
     */

    if (
        action === 'add_link'
    ) {
        if (
            !embedBlocks(
                session
            ).length
        ) {
            return replyPrivate(
                interaction,
                '? Add an embed first. Link buttons are attached to an embed.'
            );
        }

        if (
            linkCount(
                session
            ) >= 25
        ) {
            return replyPrivate(
                interaction,
                '? You have reached the 25 link-button limit.'
            );
        }

        try {
            return await interaction.showModal(
                buildLinkModal(
                    userId
                )
            );
        } catch (error) {
            console.error(
                'Link modal error:',
                error
            );

            return replyPrivate(
                interaction,
                '? Could not open the link modal.'
            );
        }
    }

    /*
     * ROLE DROPDOWN
     */

    if (
        action === 'add_role'
    ) {
        if (
            roleCount(
                session
            ) >= 5
        ) {
            return replyPrivate(
                interaction,
                '? You already have 5 role dropdowns.'
            );
        }

        return interaction.update({
            embeds: [
                buildPanelEmbed(
                    session
                )
            ],
            components:
                buildPanelComponents(
                    session,
                    true
                )
        });
    }

    /*
     * PREVIEW
     */

    if (
        action === 'preview'
    ) {
        if (
            !session.blocks.length
        ) {
            return replyPrivate(
                interaction,
                '? There is nothing to preview.'
            );
        }

        await interaction.deferUpdate();

        try {
            await previewBlocks(
                interaction,
                session.blocks
            );
        } catch (
            error
        ) {
            console.error(
                'Preview error:',
                error
            );

            await interaction.followUp({
                content:
                    '? Failed to create the preview.',
                flags:
                    MessageFlags.Ephemeral
            });
        }

        return;
    }

    /*
     * SEND
     */

    if (
        action === 'send'
    ) {
        if (
            !session.channelId
        ) {
            return replyPrivate(
                interaction,
                '? Select a destination channel first.'
            );
        }

        if (
            !session.blocks.length
        ) {
            return replyPrivate(
                interaction,
                '? Add something to the message first.'
            );
        }

        if (
            visualCount(
                session
            ) > 10
        ) {
            return replyPrivate(
                interaction,
                '? You have more than 10 visual embeds.'
            );
        }

        const channel =
            interaction.guild.channels.cache.get(
                session.channelId
            );

        if (
            !channel ||
            !channel.isTextBased()
        ) {
            return replyPrivate(
                interaction,
                '? The selected channel is invalid.'
            );
        }

        const botMember =
            interaction.guild.members.me;

        const permissions =
            botMember &&
            channel.permissionsFor(
                botMember
            );

        if (
            !permissions ||
            !permissions.has([
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.EmbedLinks,
                PermissionFlagsBits.AttachFiles
            ])
        ) {
            return replyPrivate(
                interaction,
                '? I do not have the required permissions in that channel.'
            );
        }

        await interaction.deferUpdate();

        try {
            await sendBlocks(
                channel,
                session.blocks
            );

            removeSession(
                interaction.guild.id,
                userId
            );

            return interaction.editReply({
                content:
                    `? Message sent to ${channel}.`,
                embeds: [],
                components: []
            });
        } catch (
            error
        ) {
            console.error(
                'Send error:',
                error
            );

            return interaction.editReply({
                content:
                    `? Failed to send the message.\n\`${error.message}\``,
                embeds: [],
                components: []
            });
        }
    }

    /*
     * CLEAR
     */

    if (
        action === 'clear'
    ) {
        session.blocks = [];

        saveSession(
            session
        );

        return interaction.update({
            embeds: [
                buildPanelEmbed(
                    session
                )
            ],
            components:
                buildPanelComponents(
                    session
                )
        });
    }

    /*
     * CANCEL
     */

    if (
        action === 'cancel'
    ) {
        removeSession(
            interaction.guild.id,
            userId
        );

        return interaction.update({
            content:
                '? Embed builder closed.',
            embeds: [],
            components: []
        });
    }
}

/*
 * =========================
 * CHANNEL SELECT
 * =========================
 */

async function handleChannelSelect(
    interaction
) {
    const parts =
        interaction.customId
            .split(':');

    const userId =
        parts[2];

    if (
        interaction.user.id !==
        userId
    ) {
        return replyPrivate(
            interaction,
            '? This builder belongs to another staff member.'
        );
    }

    const session =
        getSession(
            interaction.guild.id,
            userId
        );

    if (!session) {
        return replyPrivate(
            interaction,
            '? This builder session expired.'
        );
    }

    const channelId =
        interaction.values[0];

    const channel =
        interaction.guild.channels.cache.get(
            channelId
        );

    if (
        !channel ||
        !channel.isTextBased()
    ) {
        return replyPrivate(
            interaction,
            '? Invalid destination channel.'
        );
    }

    session.channelId =
        channelId;

    saveSession(
        session
    );

    return interaction.update({
        embeds: [
            buildPanelEmbed(
                session
            )
        ],
        components:
            buildPanelComponents(
                session
            )
    });
}

/*
 * =========================
 * ROLE PICKER
 * =========================
 */

async function handleRolePicker(
    interaction
) {
    const parts =
        interaction.customId
            .split(':');

    const userId =
        parts[2];

    if (
        interaction.user.id !==
        userId
    ) {
        return replyPrivate(
            interaction,
            '? This builder belongs to another staff member.'
        );
    }

    const session =
        getSession(
            interaction.guild.id,
            userId
        );

    if (!session) {
        return replyPrivate(
            interaction,
            '? This builder session expired.'
        );
    }

    if (
        roleCount(session) >= 5
    ) {
        return replyPrivate(
            interaction,
            '? You already have 5 role dropdowns.'
        );
    }

    const roles =
        interaction.values
            .map(
                roleId =>
                    interaction.guild.roles.cache.get(
                        roleId
                    )
            )
            .filter(Boolean)
            .filter(
                role =>
                    !role.managed
            )
            .filter(
                role =>
                    role.id !==
                    interaction.guild.id
            )
            .filter(
                role =>
                    interaction.guild.members.me &&
                    role.position <
                    interaction.guild.members.me
                        .roles
                        .highest
                        .position
            )
            .slice(0, 25);

    if (!roles.length) {
        return replyPrivate(
            interaction,
            '? None of those roles can be used.'
        );
    }

    session.blocks.push({
        id:
            crypto.randomUUID(),
        type:
            'role_dropdown',
        roleIds:
            roles.map(
                role =>
                    role.id
            ),
        placeholder:
            'Select your role(s)'
    });

    saveSession(
        session
    );

    return interaction.update({
        embeds: [
            buildPanelEmbed(
                session
            )
        ],
        components:
            buildPanelComponents(
                session
            )
    });
}

/*
 * =========================
 * MODAL SUBMISSION
 * =========================
 */

async function handleModal(
    interaction
) {
    const parts =
        interaction.customId
            .split(':');

    const type =
        parts[1];

    const userId =
        parts[2];

    if (
        interaction.user.id !==
        userId
    ) {
        return replyPrivate(
            interaction,
            '? This builder belongs to another staff member.'
        );
    }

    const session =
        getSession(
            interaction.guild.id,
            userId
        );

    if (!session) {
        return replyPrivate(
            interaction,
            '? This builder session expired.'
        );
    }

    /*
     * =========================
     * BANNER
     * =========================
     */

    if (
        type === 'banner'
    ) {
        if (
            visualCount(
                session
            ) >= 10
        ) {
            return replyPrivate(
                interaction,
                '? You already have 10 visual blocks.'
            );
        }

        const files =
            interaction.fields.getUploadedFiles(
                'banner_file',
                true
            );

        const file =
            files.first();

        if (!file) {
            return replyPrivate(
                interaction,
                '? No image was uploaded.'
            );
        }

        session.blocks.push({
            id:
                crypto.randomUUID(),
            type:
                'banner',
            url:
                file.url,
            filename:
                file.name
        });

        saveSession(
            session
        );

        return interaction.reply({
            content:
                `? Banner added. You now have ${session.blocks.length} block${session.blocks.length === 1 ? '' : 's'}.`,
            flags:
                MessageFlags.Ephemeral
        });
    }

    /*
     * =========================
     * EMBED
     * =========================
     */

    if (
        type === 'embed'
    ) {
        if (
            visualCount(
                session
            ) >= 10
        ) {
            return replyPrivate(
                interaction,
                '? You already have 10 visual blocks.'
            );
        }

        const title =
            interaction.fields.getTextInputValue(
                'title'
            );

        const description =
            interaction.fields.getTextInputValue(
                'description'
            );

        const imageUrl =
            interaction.fields.getTextInputValue(
                'image_url'
            );

        const embedUrl =
            interaction.fields.getTextInputValue(
                'embed_url'
            );

        if (
            imageUrl &&
            !isValidUrl(
                imageUrl
            )
        ) {
            return replyPrivate(
                interaction,
                '? Invalid image URL.'
            );
        }

        if (
            embedUrl &&
            !isValidUrl(
                embedUrl
            )
        ) {
            return replyPrivate(
                interaction,
                '? Invalid embed URL.'
            );
        }

        session.blocks.push({
            id:
                crypto.randomUUID(),
            type:
                'embed',
            title:
                title || null,
            description:
                description || null,
            imageUrl:
                imageUrl || null,
            url:
                embedUrl || null,
            links: []
        });

        saveSession(
            session
        );

        return interaction.reply({
            content:
                `? Embed added. You now have ${session.blocks.length} block${session.blocks.length === 1 ? '' : 's'}.`,
            flags:
                MessageFlags.Ephemeral
        });
    }

    /*
     * =========================
     * LINK BUTTON
     * =========================
     */

    if (
        type === 'link'
    ) {
        const embedNumberText =
            interaction.fields.getTextInputValue(
                'embed_number'
            );

        const label =
            interaction.fields.getTextInputValue(
                'button_label'
            );

        const url =
            interaction.fields.getTextInputValue(
                'button_url'
            );

        const embedNumber =
            Number(
                embedNumberText
            );

        if (
            !Number.isInteger(
                embedNumber
            ) ||
            embedNumber < 1
        ) {
            return replyPrivate(
                interaction,
                '? Enter a valid embed number.'
            );
        }

        if (
            !isValidUrl(url)
        ) {
            return replyPrivate(
                interaction,
                '? That is not a valid URL.'
            );
        }

        if (
            !label ||
            label.length > 80
        ) {
            return replyPrivate(
                interaction,
                '? The button label must be 1–80 characters.'
            );
        }

        const embeds =
            embedBlocks(
                session
            );

        const target =
            embeds[
                embedNumber - 1
            ];

        if (!target) {
            return replyPrivate(
                interaction,
                `? Embed #${embedNumber} does not exist. You currently have ${embeds.length} embed${embeds.length === 1 ? '' : 's'}.`
            );
        }

        if (
            linkCount(
                session
            ) >= 25
        ) {
            return replyPrivate(
                interaction,
                '? You already have 25 link buttons.'
            );
        }

        if (
            !Array.isArray(
                target.links
            )
        ) {
            target.links = [];
        }

        target.links.push({
            id:
                crypto.randomUUID(),
            label,
            url
        });

        saveSession(
            session
        );

        return interaction.reply({
            content:
                `? Link button **${label}** added to Embed #${embedNumber}.`,
            flags:
                MessageFlags.Ephemeral
        });
    }

    return false;
}

/*
 * =========================
 * ROLE ASSIGNMENT
 * =========================
 */

async function handleRoleAssign(
    interaction
) {
    const parts =
        interaction.customId
            .split(':');

    const menuId =
        parts[1];

    const menu =
        getRoleMenu(
            menuId
        );

    if (!menu) {
        return replyPrivate(
            interaction,
            '? This role dropdown is no longer active.'
        );
    }

    if (
        menu.guildId !==
        interaction.guild.id
    ) {
        return replyPrivate(
            interaction,
            '? This dropdown belongs to another server.'
        );
    }

    const member =
        await interaction.guild.members
            .fetch(
                interaction.user.id
            )
            .catch(
                () => null
            );

    if (!member) {
        return replyPrivate(
            interaction,
            '? Could not find your server membership.'
        );
    }

    const botMember =
        interaction.guild.members.me;

    if (!botMember) {
        return replyPrivate(
            interaction,
            '? Could not verify the bot role.'
        );
    }

    const added = [];
    const removed = [];
    const skipped = [];

    for (
        const roleId of interaction.values
    ) {
        if (
            !menu.roleIds.includes(
                roleId
            )
        ) {
            continue;
        }

        const role =
            interaction.guild.roles.cache.get(
                roleId
            );

        if (
            !role ||
            role.managed ||
            role.id ===
            interaction.guild.id ||
            role.position >=
            botMember.roles.highest.position ||
            role.permissions.has(
                PermissionFlagsBits.Administrator
            )
        ) {
            skipped.push(
                roleId
            );

            continue;
        }

        try {
            if (
                member.roles.cache.has(
                    role.id
                )
            ) {
                await member.roles.remove(
                    role,
                    'Embed role dropdown'
                );

                removed.push(
                    role.name
                );
            } else {
                await member.roles.add(
                    role,
                    'Embed role dropdown'
                );

                added.push(
                    role.name
                );
            }
        } catch (error) {
            console.error(
                'Role assignment error:',
                error
            );

            skipped.push(
                role.name
            );
        }
    }

    const result = [];

    if (
        added.length
    ) {
        result.push(
            `Added: ${added.join(', ')}`
        );
    }

    if (
        removed.length
    ) {
        result.push(
            `Removed: ${removed.join(', ')}`
        );
    }

    if (
        skipped.length
    ) {
        result.push(
            `Skipped: ${skipped.length}`
        );
    }

    return interaction.reply({
        content:
            result.length
                ? result.join('\n')
                : 'No role changes were made.',
        flags:
            MessageFlags.Ephemeral
    });
}

/*
 * =========================
 * MASTER HANDLER
 * =========================
 */

async function handleInteraction(
    interaction
) {
    try {
        if (
            interaction.isButton() &&
            interaction.customId.startsWith(
                'embed:'
            )
        ) {
            await handleButton(
                interaction
            );

            return true;
        }

        if (
            interaction.isChannelSelectMenu() &&
            interaction.customId.startsWith(
                'embed:channel:'
            )
        ) {
            await handleChannelSelect(
                interaction
            );

            return true;
        }

        if (
            interaction.isRoleSelectMenu() &&
            interaction.customId.startsWith(
                'embed:rolepicker:'
            )
        ) {
            await handleRolePicker(
                interaction
            );

            return true;
        }

        if (
            interaction.isRoleSelectMenu() &&
            interaction.customId.startsWith(
                'roleassign:'
            )
        ) {
            await handleRoleAssign(
                interaction
            );

            return true;
        }

        if (
            interaction.isModalSubmit() &&
            interaction.customId.startsWith(
                'embedmodal:'
            )
        ) {
            await handleModal(
                interaction
            );

            return true;
        }

        return false;
    } catch (error) {
        console.error(
            'Embed builder error:',
            error
        );

        try {
            await replyPrivate(
                interaction,
                `? Something went wrong while using the embed builder.\n\`${error.message}\``
            );
        } catch {
            // Ignore secondary interaction errors.
        }

        return true;
    }
}

module.exports = {
    createSession,
    getSession,
    saveSession,
    removeSession,
    buildPanelEmbed,
    buildPanelComponents,
    handleInteraction
};