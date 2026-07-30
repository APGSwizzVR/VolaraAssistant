const {
    ModalBuilder,
    LabelBuilder,
    FileUploadBuilder,
    TextInputBuilder,
    TextInputStyle
} = require('discord.js');

function textLabel(
    label,
    customId,
    {
        style = TextInputStyle.Short,
        required = false,
        placeholder = '',
        maxLength
    } = {}
) {
    const input = new TextInputBuilder()
        .setCustomId(customId)
        .setStyle(style)
        .setRequired(required);

    if (placeholder) {
        input.setPlaceholder(placeholder);
    }

    if (maxLength) {
        input.setMaxLength(maxLength);
    }

    return new LabelBuilder()
        .setLabel(label)
        .setTextInputComponent(input);
}

function fileLabel(
    label,
    customId,
    description
) {
    const upload = new FileUploadBuilder()
        .setCustomId(customId)
        .setMinValues(1)
        .setMaxValues(1)
        .setRequired(true);

    return new LabelBuilder()
        .setLabel(label)
        .setDescription(description)
        .setFileUploadComponent(upload);
}

/*
 * =========================
 * BANNER
 * =========================
 */

function buildBannerModal(userId) {
    return new ModalBuilder()
        .setCustomId(
            `embedmodal:banner:${userId}`
        )
        .setTitle('Add Banner')
        .addLabelComponents(
            fileLabel(
                'Banner Image',
                'banner_file',
                'Upload the image you want to use as a banner.'
            )
        );
}

/*
 * =========================
 * EMBED
 * =========================
 */

function buildEmbedModal(userId) {
    return new ModalBuilder()
        .setCustomId(
            `embedmodal:embed:${userId}`
        )
        .setTitle('Add Embed')
        .addLabelComponents(
            textLabel(
                'Title',
                'title',
                {
                    required: false,
                    placeholder: 'Embed title',
                    maxLength: 256
                }
            ),

            textLabel(
                'Description',
                'description',
                {
                    style: TextInputStyle.Paragraph,
                    required: true,
                    placeholder: 'Embed description',
                    maxLength: 4000
                }
            ),

            textLabel(
                'Image URL',
                'image_url',
                {
                    required: false,
                    placeholder: 'https://example.com/image.png',
                    maxLength: 1000
                }
            ),

            textLabel(
                'Embed URL',
                'embed_url',
                {
                    required: false,
                    placeholder: 'https://example.com',
                    maxLength: 1000
                }
            )
        );
}

/*
 * =========================
 * LINK BUTTON
 * =========================
 */

function buildLinkModal(userId) {
    return new ModalBuilder()
        .setCustomId(
            `embedmodal:link:${userId}`
        )
        .setTitle('Add Link Button')
        .addLabelComponents(
            textLabel(
                'Embed Number',
                'embed_number',
                {
                    required: true,
                    placeholder: 'Example: 1',
                    maxLength: 2
                }
            ),

            textLabel(
                'Button Label',
                'button_label',
                {
                    required: true,
                    placeholder: 'Example: Website',
                    maxLength: 80
                }
            ),

            textLabel(
                'Button URL',
                'button_url',
                {
                    required: true,
                    placeholder: 'https://example.com',
                    maxLength: 512
                }
            )
        );
}

module.exports = {
    buildBannerModal,
    buildEmbedModal,
    buildLinkModal
};