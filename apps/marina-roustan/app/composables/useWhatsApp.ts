/** The practice's WhatsApp chat, opened with the appointment request already typed. */
export const useWhatsApp = () => {
    const { site } = useAppConfig();
    const { t } = useI18n();

    return computed(
        () => `${site.contact.whatsapp}?text=${encodeURIComponent(t("contact.whatsappText"))}`,
    );
};
