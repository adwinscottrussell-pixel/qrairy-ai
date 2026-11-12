/*
 * studio-shell.js — Landing Page Studio V3: wires the Studio together.
 *
 * The approved layout (Phase 2A-2) with the Local Business placeholder
 * design: Sections / Add panel, live preview (studio-preview.js), the
 * Content / Style / Settings inspector (studio-inspector.js), the template
 * strip and the Studio appearance (Light / Dark / System).
 *
 * Phase 2A-3A / 2A-3B: the Hero and Buttons sections are editable. The
 * design lives only in memory (studio-store.js) with Undo / Redo; nothing is
 * saved: Save Draft and Publish stay disabled, and a reload starts again
 * from the demo. While anything is invalid, the preview keeps the last valid
 * version and says so. Adding, moving or deleting sections and the other
 * section types follow in later steps.
 *
 * No network: this file never calls an API (studio-routing.js decides where
 * the Studio may run at all: local mode, or preview mode on the protected
 * Studio staging address; both work on the in-memory demo only). The preview
 * is rendered by the shared js/lpV3/core.js.
 *
 * Deals / Offers (D2): the owner's real deals come from
 * studio-deals-data.js (read only, the one file with requests), only when
 * studio-routing.js gives an API address; this file hands it the Clerk
 * session token and passes the result to the renderer. Without an address
 * the preview shows labelled samples. The sign-in (Clerk) is loaded by
 * studio-auth.js on the connected preview only; the deals load once it is
 * known, and again when the signed-in account changes.
 *
 * Save Draft (Phase B): on one of the owner's own pages, Save Draft (and
 * Ctrl / Cmd + S) stores the draft through studio-pages-data.js
 * (PUT /studio/pages/<slug>/design with the revision the editor holds). The
 * live page never changes; Publish stays disabled. A newer version saved
 * elsewhere is never overwritten: the owner chooses "Load saved version" or
 * "Keep editing". Unsaved changes are protected: leaving the page, opening
 * another page and signing out ask first. When the session ends or another
 * account signs in, the customer's page and deals leave the Studio at once
 * (nothing is kept in the browser).
 *
 * Sections (Phase C): the Add library adds a section (neutral starter
 * content in the page's language) below the selected one and opens its
 * editor; each row of the Sections list can move its section up or down,
 * duplicate it (not Hero, Deals / Offers, Loyalty: one per page) or remove it
 * (asking first when it holds the owner's content, is the only Hero or has
 * links pointing to it; those links then point to the page top). Alt + Up /
 * Down moves the selected section, Delete in the list removes it. Every
 * change is one Undo step in studio-store.js. Loyalty is shown as "Coming
 * soon". No drag and drop.
 *
 * Builder workspace (Phase C.1): on this page the QRAIVY sidebar starts as
 * its icon rail (only here, never stored: the other Admin pages keep their
 * own setting), "Back to Dashboard" leads to dashboard.html, the theme lives
 * in the "⋯" menu, Publish says "Coming soon", the demo is labelled "Sample
 * page", and an opened page starts on its Sections list.
 */
(function () {
  'use strict';
  var V3 = window.QraivyV3;
  var STORE = window.QraivyStudioStore, PREVIEW = window.QraivyStudioPreview, INSPECTOR = window.QraivyStudioInspector;
  // the demo's starter photos: shown from the Studio's own files, with the AI label (2A-3H);
  // the preview frames get them inline (studio-demo-images.js prepare())
  // E3: the template example values of an onboarding draft (studio-demo-fields.js with the template catalog); none without them
  var DEMO_FIELDS = window.QraivyStudioDemoFields || null, TPL_CATALOG = window.QraivyOnboardingTemplates || null;
  var DEMO_IMAGES = window.QraivyStudioDemoImages || { localizeHtml: function (h) { return h; }, localSrc: function () { return null; }, displaySrc: function (u) { return u; } };
  var ROUTING = window.QRAIVY_STUDIO_ROUTING || { blocked: true };
  var DEALS = window.QraivyStudioDeals;
  var AUTH = window.QraivyStudioAuth ? window.QraivyStudioAuth.createAuth({ routing: ROUTING }) : null;
  var PAGES = window.QraivyStudioPages;
  var THEME_KEY = 'qraivy.studio.theme';
  var TEMPLATES_KEY = 'qraivy.studio.templates';
  var PANELS_KEY = 'qraivy.studio.panels';
  var $ = function (id) { return document.getElementById(id); };
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } return null; }

  // ── texts ──
  var T = {
    en: {
      title: 'Landing Page Studio', subtitle: 'Create a beautiful mobile landing page for your business.', local_mode: 'Local preview · not saved', preview_mode: 'Preview · not saved',
      theme: 'Theme', theme_light: 'Light', theme_dark: 'Dark', theme_system: 'System', preview: 'Preview', save_draft: 'Save Draft', publish: 'Publish',
      save_no_page: 'Open one of your pages to save a draft.', save_hint: 'Save this draft (Ctrl+S / ⌘S). Your live page does not change.', save_invalid: 'Fix the highlighted field to save.',
      publish_disabled: 'Publishing is not available yet.', more: 'More',
      save_unsaved: 'Unsaved changes', save_saving: 'Saving …', save_saved: 'Saved', save_failed: 'Save failed', save_conflict: 'Conflict detected',
      save_unsaved_long: 'Your changes are not saved yet.', save_saving_long: 'Your draft is being saved.', save_saved_long: 'Draft saved {time}. Your live page is unchanged.',
      save_failed_long: 'Your draft could not be saved. Your changes are kept here; try again.', save_invalid_long: 'The server did not accept this draft. Your changes are kept here.',
      conflict_text: 'This page was saved in another tab or on another device. Nothing was overwritten.', conflict_load: 'Load saved version', conflict_keep: 'Keep editing',
      conflict_load_confirm: 'Load the saved version? Your unsaved changes here will be lost.', signout_confirm: 'Sign out? Your unsaved changes on this page will be lost.',
      menu_history: 'Version history', menu_settings: 'Page settings', menu_classic: 'Switch back to the classic page', menu_note: 'Available once the Studio is connected.',
      saved_tip_title: '✓ Draft saved', saved_tip_text: 'You can delete drafts from the ⋮ menu in the top-right corner.',
      delete_draft: 'Delete draft', delete_name: '“{name}”', delete_title: 'Delete this draft?', delete_text: 'This draft will be permanently deleted. This action cannot be undone.',
      delete_cancel: 'Cancel', delete_confirm: 'Delete draft', delete_busy: 'Deleting…', delete_done: '“{name}” was deleted.',
      delete_conflict: 'This draft was changed in another tab or window. Nothing was deleted. Reload it and try again.',
      delete_not_draft: 'This page is published, so it cannot be deleted here. Nothing was deleted.',
      delete_failed: 'The draft could not be deleted. Nothing was changed. Please try again.', delete_signin: 'Please sign in again to delete this draft. Nothing was deleted.',
      tab_sections: 'Sections', tab_add: 'Add', close: 'Close', add_section: 'Add Section', add_custom: 'Add Custom Section', sec_empty: 'Empty – add content',
      guide_empty: 'Add your content – this section isn’t shown on your public page until it has content.',
      guide_example: 'Your template showed example content here. Add your own information.',
      guide_demo: 'This section contains example content. Replace it with your own information.', ex_badge: 'Example', page_sections: 'Page sections', open_sections: 'Sections', open_edit: 'Edit section',
      page: 'Page', device: 'Device', desktop: 'Desktop', tablet: 'Tablet', mobile: 'Mobile', undo: 'Undo', redo: 'Redo',
      phone_note: 'Full editing works on a tablet or computer. On a phone you can preview and publish.',
      edit_section: 'Edit Section', insp_content: 'Content', insp_style: 'Style', insp_settings: 'Settings',
      undone: 'Undone', redone: 'Redone', preview_stale: 'Preview shows the last valid version. Fix the highlighted field.', select_section: 'Select a section on the left to see its settings.',
      templates: 'Page Templates', add_later: 'Adding sections arrives in the next step.',
      page_label: 'Page', page_src_import: 'Current page', page_src_draft: 'Studio draft', page_loading: 'Loading your pages …',
      page_loading_short: 'Loading …', page_empty_short: 'No landing page yet', page_signin_short: 'Please sign in', page_error_short: 'Pages not loaded',
      page_forbidden_short: 'Not one of your pages', page_notfound_short: 'Not one of your pages', page_invalid_short: 'Cannot be opened yet', page_not_live: ' (not live)', page_retry: 'Try again', page_signin_btn: 'Sign in', page_dashboard: 'Go to dashboard', page_onboard: 'Create your first page',
      page_loaded_import: 'Your current page “{name}”, opened in the Studio. Save Draft keeps your changes; your live page does not change.', page_loaded_draft: 'Your saved Studio draft of “{name}”. Your live page does not change.',
      page_empty: 'You have no landing page yet. Create one in the dashboard; until then the Studio shows a sample page.',
      page_empty_isolated: 'You have no landing page yet. This test environment has no dashboard; until a draft exists the Studio shows a sample page.', page_empty_isolated_short: 'No landing page yet', page_signin: 'Sign in to open your landing pages.',
      page_error: 'Your pages could not be loaded. The Studio shows a sample page.', page_forbidden: 'This page belongs to another account.', page_notfound: 'This page is not one of your pages.',
      page_invalid: 'This page cannot be opened in the Studio yet.', page_switch_confirm: 'Open another page? Your changes on this page are not saved and will be lost.',
      unavailable_title: "Landing Page Studio isn't available here yet", unavailable_text: 'The new Studio is still being built and tested. Your landing pages keep working as before.', unavailable_back: 'Back to Smart QR Pages',
      chip_all: 'All', chip_popular: 'Popular', chip_business: 'Business', chip_media: 'Media', chip_more: 'More',
      hidden: 'Hidden', items: '{n} items', change_image: 'Change Image', remove: 'Remove', no_image: 'No image yet',
      variant: 'Layout', yes: 'Yes', no: 'No', section_id: 'Section ID', anchor: 'Link name (#)', visibility: 'Show on page', section_header: 'Header', section_footer: 'Footer',
      hide_left: 'Hide sections panel', hide_right: 'Hide edit panel', local_account: 'Local preview', preview_account: 'Preview', not_signed_in: 'Not signed in',
      sec_add: 'Add {label}', lib_soon: 'Coming soon', lib_only_one: 'Already on your page', lib_max: 'Maximum of 40 sections reached',
      sec_actions: 'Actions for {label}', sec_move_up: 'Move {label} up', sec_move_down: 'Move {label} down', sec_duplicate: 'Duplicate {label}', sec_remove: 'Remove {label}',
      sec_no_dup: 'Only one {label} section per page', sec_added: '{label} added.', sec_duplicated: '{label} duplicated.', sec_moved: '{label} moved to position {i} of {n}.',
      sec_removed: '{label} removed. Undo brings it back.', sec_removed_links: ' Links to it now point to the page top: {n}.', sec_failed: 'This change would make the page invalid and was not applied.',
      sec_remove_q: 'Remove “{label}”?', sec_remove_content: 'This section contains your content.', sec_remove_last_hero: 'This is the only Hero on your page: without it, your page has no header area.',
      sec_remove_link: 'One link on your page points to this section. It will be reset to the page top.', sec_remove_links: '{n} links on your page point to this section. They will be reset to the page top.',
      sec_remove_undo: 'You can undo this.',
      back_dashboard: 'Back to Dashboard', sample_page: 'Sample page', coming_soon: 'Coming soon',
      publish_note: 'Publishing arrives in a later step. Until then your published page stays exactly as it is.',
      act_up: 'Up', act_down: 'Down', act_duplicate: 'Duplicate', act_remove: 'Remove',
    },
    de: {
      title: 'Landing Page Studio', subtitle: 'Erstelle eine schöne mobile Landingpage für dein Unternehmen.', local_mode: 'Lokale Vorschau · nicht gespeichert', preview_mode: 'Vorschau · nicht gespeichert',
      theme: 'Design', theme_light: 'Hell', theme_dark: 'Dunkel', theme_system: 'System', preview: 'Vorschau', save_draft: 'Entwurf speichern', publish: 'Veröffentlichen',
      save_no_page: 'Öffnen Sie eine Ihrer Seiten, um einen Entwurf zu speichern.', save_hint: 'Entwurf speichern (Strg+S / ⌘S). Ihre Live-Seite ändert sich nicht.', save_invalid: 'Korrigieren Sie das markierte Feld, um zu speichern.',
      publish_disabled: 'Veröffentlichen ist noch nicht verfügbar.', more: 'Mehr',
      save_unsaved: 'Nicht gespeichert', save_saving: 'Wird gespeichert …', save_saved: 'Gespeichert', save_failed: 'Speichern fehlgeschlagen', save_conflict: 'Konflikt erkannt',
      save_unsaved_long: 'Ihre Änderungen sind noch nicht gespeichert.', save_saving_long: 'Ihr Entwurf wird gespeichert.', save_saved_long: 'Entwurf gespeichert um {time}. Ihre Live-Seite ist unverändert.',
      save_failed_long: 'Ihr Entwurf konnte nicht gespeichert werden. Ihre Änderungen bleiben hier erhalten; versuchen Sie es erneut.', save_invalid_long: 'Der Server hat diesen Entwurf nicht angenommen. Ihre Änderungen bleiben hier erhalten.',
      conflict_text: 'Diese Seite wurde in einem anderen Tab oder auf einem anderen Gerät gespeichert. Es wurde nichts überschrieben.', conflict_load: 'Gespeicherte Fassung laden', conflict_keep: 'Weiter bearbeiten',
      conflict_load_confirm: 'Gespeicherte Fassung laden? Ihre nicht gespeicherten Änderungen hier gehen verloren.', signout_confirm: 'Abmelden? Ihre nicht gespeicherten Änderungen an dieser Seite gehen verloren.',
      menu_history: 'Versionsverlauf', menu_settings: 'Seiteneinstellungen', menu_classic: 'Zur klassischen Seite zurück', menu_note: 'Verfügbar, sobald das Studio verbunden ist.',
      saved_tip_title: '✓ Entwurf gespeichert', saved_tip_text: 'Sie können Ihre Entwürfe über das ⋮ Menü oben rechts löschen.',
      delete_draft: 'Entwurf löschen', delete_name: '„{name}“', delete_title: 'Diesen Entwurf löschen?', delete_text: 'Dieser Entwurf wird dauerhaft gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.',
      delete_cancel: 'Abbrechen', delete_confirm: 'Entwurf löschen', delete_busy: 'Wird gelöscht …', delete_done: '„{name}“ wurde gelöscht.',
      delete_conflict: 'Dieser Entwurf wurde in einem anderen Tab oder Fenster geändert. Es wurde nichts gelöscht. Laden Sie ihn neu und versuchen Sie es erneut.',
      delete_not_draft: 'Diese Seite ist veröffentlicht und kann hier nicht gelöscht werden. Es wurde nichts gelöscht.',
      delete_failed: 'Der Entwurf konnte nicht gelöscht werden. Es wurde nichts geändert. Bitte versuchen Sie es erneut.', delete_signin: 'Bitte melden Sie sich erneut an, um diesen Entwurf zu löschen. Es wurde nichts gelöscht.',
      tab_sections: 'Abschnitte', tab_add: 'Hinzufügen', close: 'Schließen', add_section: 'Abschnitt hinzufügen', add_custom: 'Eigenen Abschnitt hinzufügen', sec_empty: 'Leer – Inhalt hinzufügen',
      guide_empty: 'Inhalt hinzufügen – dieser Abschnitt erscheint erst auf Ihrer öffentlichen Seite, wenn er Inhalte hat.',
      guide_example: 'Ihre Vorlage hat hier Beispielinhalte gezeigt. Ergänzen Sie Ihre eigenen Angaben.',
      guide_demo: 'Dieser Bereich enthält Beispielinhalte. Ersetzen Sie diese durch Ihre eigenen Angaben.', ex_badge: 'Beispiel', page_sections: 'Abschnitte der Seite', open_sections: 'Abschnitte', open_edit: 'Abschnitt bearbeiten',
      page: 'Seite', device: 'Gerät', desktop: 'Desktop', tablet: 'Tablet', mobile: 'Smartphone', undo: 'Rückgängig', redo: 'Wiederholen',
      phone_note: 'Vollständig bearbeiten kannst du auf Tablet oder Computer. Auf dem Smartphone: Vorschau und Veröffentlichen.',
      edit_section: 'Abschnitt bearbeiten', insp_content: 'Inhalt', insp_style: 'Stil', insp_settings: 'Einstellungen',
      undone: 'Rückgängig gemacht', redone: 'Wiederholt', preview_stale: 'Die Vorschau zeigt die letzte gültige Version. Korrigiere das markierte Feld.', select_section: 'Wähle links einen Abschnitt, um seine Einstellungen zu sehen.',
      templates: 'Seitenvorlagen', add_later: 'Abschnitte hinzufügen folgt im nächsten Schritt.',
      page_label: 'Seite', page_src_import: 'Aktuelle Seite', page_src_draft: 'Studio-Entwurf', page_loading: 'Ihre Seiten werden geladen …',
      page_loading_short: 'Wird geladen …', page_empty_short: 'Noch keine Landingpage', page_signin_short: 'Bitte anmelden', page_error_short: 'Seiten nicht geladen',
      page_forbidden_short: 'Nicht Ihre Seite', page_notfound_short: 'Nicht Ihre Seite', page_invalid_short: 'Noch nicht zu öffnen', page_not_live: ' (nicht live)', page_retry: 'Erneut versuchen', page_signin_btn: 'Anmelden', page_dashboard: 'Zum Dashboard', page_onboard: 'Erste Seite erstellen',
      page_loaded_import: 'Ihre aktuelle Seite „{name}“, im Studio geöffnet. „Entwurf speichern“ sichert Ihre Änderungen; Ihre Live-Seite ändert sich nicht.', page_loaded_draft: 'Ihr gespeicherter Studio-Entwurf von „{name}“. Ihre Live-Seite ändert sich nicht.',
      page_empty: 'Sie haben noch keine Landingpage. Erstellen Sie eine im Dashboard – bis dahin zeigt das Studio eine Beispielseite.',
      page_empty_isolated: 'Sie haben noch keine Landingpage. Diese Testumgebung hat kein Dashboard – bis ein Entwurf existiert, zeigt das Studio eine Beispielseite.', page_empty_isolated_short: 'Noch keine Landingpage', page_signin: 'Melden Sie sich an, um Ihre Landingpages zu öffnen.',
      page_error: 'Ihre Seiten konnten nicht geladen werden. Das Studio zeigt eine Beispielseite.', page_forbidden: 'Diese Seite gehört zu einem anderen Konto.', page_notfound: 'Diese Seite gehört nicht zu Ihren Seiten.',
      page_invalid: 'Diese Seite kann im Studio noch nicht geöffnet werden.', page_switch_confirm: 'Andere Seite öffnen? Ihre Änderungen an dieser Seite sind nicht gespeichert und gehen verloren.',
      unavailable_title: 'Das Landing Page Studio ist hier noch nicht verfügbar', unavailable_text: 'Das neue Studio wird noch gebaut und getestet. Deine Landingpages funktionieren weiter wie bisher.', unavailable_back: 'Zurück zu den Smart-QR-Seiten',
      chip_all: 'Alle', chip_popular: 'Beliebt', chip_business: 'Business', chip_media: 'Medien', chip_more: 'Mehr',
      hidden: 'Ausgeblendet', items: '{n} Einträge', change_image: 'Bild ändern', remove: 'Entfernen', no_image: 'Noch kein Bild',
      variant: 'Layout', yes: 'Ja', no: 'Nein', section_id: 'Abschnitts-ID', anchor: 'Linkname (#)', visibility: 'Auf der Seite zeigen', section_header: 'Kopfzeile', section_footer: 'Fußzeile',
      hide_left: 'Abschnittsleiste ausblenden', hide_right: 'Bearbeitungsleiste ausblenden', local_account: 'Lokale Vorschau', preview_account: 'Vorschau', not_signed_in: 'Nicht angemeldet',
      sec_add: '{label} hinzufügen', lib_soon: 'Demnächst verfügbar', lib_only_one: 'Bereits auf Ihrer Seite', lib_max: 'Höchstens 40 Abschnitte möglich',
      sec_actions: 'Aktionen für {label}', sec_move_up: '{label} nach oben verschieben', sec_move_down: '{label} nach unten verschieben', sec_duplicate: '{label} duplizieren', sec_remove: '{label} entfernen',
      sec_no_dup: 'Nur ein Abschnitt „{label}“ pro Seite', sec_added: '„{label}“ hinzugefügt.', sec_duplicated: '„{label}“ dupliziert.', sec_moved: '„{label}“ an Position {i} von {n} verschoben.',
      sec_removed: '„{label}“ entfernt. Mit „Rückgängig“ holen Sie ihn zurück.', sec_removed_links: ' Links dorthin führen jetzt zum Seitenanfang: {n}.', sec_failed: 'Diese Änderung würde die Seite ungültig machen und wurde nicht ausgeführt.',
      sec_remove_q: '„{label}“ entfernen?', sec_remove_content: 'Dieser Abschnitt enthält Ihre Inhalte.', sec_remove_last_hero: 'Das ist der einzige Hero-Abschnitt Ihrer Seite: Ohne ihn hat Ihre Seite keinen Kopfbereich.',
      sec_remove_link: 'Ein Link auf Ihrer Seite führt zu diesem Abschnitt. Er wird auf den Seitenanfang zurückgesetzt.', sec_remove_links: '{n} Links auf Ihrer Seite führen zu diesem Abschnitt. Sie werden auf den Seitenanfang zurückgesetzt.',
      sec_remove_undo: 'Sie können das rückgängig machen.',
      back_dashboard: 'Zum Dashboard', sample_page: 'Beispielseite', coming_soon: 'Bald verfügbar',
      publish_note: 'Veröffentlichen folgt in einem späteren Schritt. Bis dahin bleibt Ihre veröffentlichte Seite genau so, wie sie ist.',
      act_up: 'Nach oben', act_down: 'Nach unten', act_duplicate: 'Duplizieren', act_remove: 'Entfernen',
    },
  };
  // D2.3b-3: the Text type is called "Custom Section" in the Studio, as in the onboarding (the type itself stays "text")
  var SECTION_TEXT = {
    en: {
      text: ['Custom Section', 'Your own heading and text · add as many as you need'],
    },
    de: {
      hero: ['Hero', 'Auffälliger Kopfbereich mit Bild, Text und Buttons'], gallery: ['Galerie', 'Bilder, Produkte oder Speisekarte'],
      dealsOffers: ['Angebote', 'Aktuelle Angebote und Aktionen zeigen'], loyalty: ['Treueprogramm', 'Digitale Stempelkarte und Prämien'],
      products: ['Produkte', 'Produkte mit Links zum Shop'], openingHours: ['Öffnungszeiten', 'Deine Geschäftszeiten zeigen'],
      contact: ['Kontakt', 'Karte, Adresse, Telefon, E-Mail'], buttons: ['Buttons', 'WhatsApp, Anruf, Route, Website'],
      socialMedia: ['Social Media', 'Instagram, Facebook, TikTok usw.'], text: ['Eigener Abschnitt', 'Ihre eigene Überschrift und Ihr eigener Text · beliebig oft'],
    },
  };
  var FIELD = {
    en: { eyebrow: 'Badge', headline: 'Headline', subheadline: 'Subheadline', backgroundImage: 'Background Image', imageAlt: 'Image description', overlay: 'Image darkening (%)',
      primary: 'Primary Button', secondary: 'Secondary Button', text: 'Text', target: 'Link', icon: 'Icon', color: 'Colour', title: 'Title', subtitle: 'Subtitle', items: 'Items',
      images: 'Images', maxItems: 'Number of offers', showAllText: '"Show all" text', showAllTarget: '"Show all" link', showWalletButtons: 'Wallet buttons', days: 'Days', note: 'Note',
      address: 'Address', phone: 'Phone', email: 'Email', mapsUrl: 'Map link', showMapLink: 'Show route button', links: 'Links', heading: 'Heading', body: 'Text', image: 'Image',
      background: 'Background', align: 'Alignment', spacing: 'Spacing' },
    de: { eyebrow: 'Badge', headline: 'Überschrift', subheadline: 'Unterzeile', backgroundImage: 'Hintergrundbild', imageAlt: 'Bildbeschreibung', overlay: 'Bild abdunkeln (%)',
      primary: 'Haupt-Button', secondary: 'Zweiter Button', text: 'Text', target: 'Link', icon: 'Symbol', color: 'Farbe', title: 'Titel', subtitle: 'Untertitel', items: 'Einträge',
      images: 'Bilder', maxItems: 'Anzahl Angebote', showAllText: 'Text „Alle anzeigen“', showAllTarget: 'Link „Alle anzeigen“', showWalletButtons: 'Wallet-Buttons', days: 'Tage', note: 'Hinweis',
      address: 'Adresse', phone: 'Telefon', email: 'E-Mail', mapsUrl: 'Karten-Link', showMapLink: 'Routen-Button zeigen', links: 'Links', heading: 'Überschrift', body: 'Text', image: 'Bild',
      background: 'Hintergrund', align: 'Ausrichtung', spacing: 'Abstand' },
  };
  var TEMPLATES = [
    { id: 'local', cls: 'st-tpl--local', thumb: 'Tradition trifft Genuss', en: ['Local Business', 'Perfect for restaurants, bakeries, salons and local shops.'], de: ['Lokales Geschäft', 'Ideal für Restaurants, Bäckereien, Salons und Läden vor Ort.'] },
    { id: 'bio', cls: 'st-tpl--bio', thumb: 'Dein Link in Bio', en: ['Link-in-Bio', 'Ideal for creators, influencers and social profiles.'], de: ['Link-in-Bio', 'Ideal für Creator, Influencer und Social-Profile.'] },
    { id: 'gallery', cls: 'st-tpl--gallery', thumb: 'Natürliche Schönheit', en: ['Product Gallery', 'Show your products with images and purchase links.'], de: ['Produktgalerie', 'Zeige deine Produkte mit Bildern und Kauf-Links.'] },
    { id: 'campaign', cls: 'st-tpl--campaign', thumb: 'Sommer Angebote', en: ['Campaign Page', 'Promotions, seasonal campaigns and lead generation.'], de: ['Kampagnenseite', 'Aktionen, Saisonkampagnen und Leadgewinnung.'] },
    { id: 'loyalty', cls: 'st-tpl--loyalty', thumb: 'Unsere Stempelkarte', en: ['Loyalty & Rewards', 'Customer loyalty, rewards and subscriber signup.'], de: ['Treue & Prämien', 'Kundentreue, Prämien und Anmeldungen.'] },
  ];
  var CHIPS = ['all', 'popular', 'business', 'media', 'more'];

  var state = { lang: 'en', chip: 'all', leftTab: 'add', insp: 'content' };
  var editor = null, preview = null, inspector = null;
  // the Deals / Offers preview: { state, pages, page, items, withheld } (studio-deals-data.js)
  var dealsData = null, dealsView = { state: 'sample', pages: [], page: '', items: [], withheld: 0 }, dealsLoad = 0;
  // the owner's own pages (studio-pages-data.js): state off | loading | ready | empty | signin | error |
  // forbidden | notfound | invalid; current = the page open in the editor (null: the demo)
  // revision: the saved draft's (null: no draft yet); owner: who opened it (the sign-in)
  // origin (D2.3b-1): where the open page came from (studio-pages-data.js load(): checked; null for any other page), kept only while that page is open
  var pagesData = null, pageView = { state: 'off', pages: [], current: null, source: '', revision: null, owner: null, origin: null }, pageLoad = 0;
  // Save Draft: state idle | saved | error | conflict; busy while a save runs; gen: answers of an older page / account are ignored
  var saveView = { state: 'idle', busy: false, savedAt: null, invalid: false }, saveGen = 0, leaving = false;
  function lang() { return window.QraivyShell ? window.QraivyShell.lang() : 'en'; }
  function t(k) { var d = T[state.lang] || T.en; return Object.prototype.hasOwnProperty.call(d, k) ? d[k] : T.en[k]; }
  function sectionText(type) {
    var lib = V3.library().filter(function (s) { return s.type === type; })[0];
    var de = SECTION_TEXT[state.lang] && SECTION_TEXT[state.lang][type];
    return de ? { label: de[0], description: de[1] } : { label: lib.label, description: lib.description };
  }
  // D2.3b-2: the brand colour of the page now in the editor (the demo, a template draft, a customer page; its
  // current theme, Undo / Redo included), V3's default when it has none or not a valid one
  function pageBrand() {
    var th = editor && editor.theme ? editor.theme() : null;
    var b = th && th.palette ? th.palette.brand : null;
    return (typeof b === 'string' && /^#[0-9a-fA-F]{6}$/.test(b) ? b : V3.DEFAULT_PALETTE.brand).toLowerCase();
  }
  function fieldLabel(k) { var d = FIELD[state.lang] || FIELD.en; return d[k] || FIELD.en[k] || k; }
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function icon(id, cls) {
    var ns = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(ns, 'svg'); s.setAttribute('class', 'st-ic' + (cls ? ' ' + cls : '')); s.setAttribute('aria-hidden', 'true');
    var u = document.createElementNS(ns, 'use'); u.setAttribute('href', '#' + id); s.appendChild(u); return s;
  }

  // ── static texts ──
  function applyTexts() {
    document.querySelectorAll('[data-st]').forEach(function (n) { n.textContent = t(n.getAttribute('data-st')); });
    document.querySelectorAll('[data-st-aria]').forEach(function (n) { var v = t(n.getAttribute('data-st-aria')); n.setAttribute('aria-label', v); n.setAttribute('title', v); });
    document.querySelectorAll('[data-st-title]').forEach(function (n) { n.setAttribute('title', t(n.getAttribute('data-st-title'))); });
  }
  window.toggleLang = function () {
    var next = lang() === 'en' ? 'de' : 'en';
    if (window.QraivyShell) window.QraivyShell.apply(next);
    state.lang = next;
    renderAll();
  };

  // ── appearance (Studio chrome only) ──
  var darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function themePref() { var p = store(THEME_KEY); return p === 'dark' || p === 'system' ? p : 'light'; }
  function applyTheme() {
    var pref = themePref();
    var dark = pref === 'dark' || (pref === 'system' && darkQuery && darkQuery.matches);
    document.documentElement.setAttribute('data-studio-theme', dark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-studio-theme-pref', pref);
    document.querySelectorAll('[data-theme-pref]').forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-theme-pref') === pref)); });
  }
  function bindTheme() {
    document.querySelectorAll('[data-theme-pref]').forEach(function (b) {
      b.addEventListener('click', function () { store(THEME_KEY, b.getAttribute('data-theme-pref')); applyTheme(); });
    });
    if (darkQuery) { var f = function () { if (themePref() === 'system') applyTheme(); }; if (darkQuery.addEventListener) darkQuery.addEventListener('change', f); else if (darkQuery.addListener) darkQuery.addListener(f); }
    applyTheme();
  }

  // ── left: Add (library) and Sections (outline) ──
  function renderChips() {
    var box = $('st-chips'); box.textContent = '';
    CHIPS.forEach(function (c) {
      var b = el('button', { type: 'button', class: 'st-chip', 'aria-pressed': String(state.chip === c), text: t('chip_' + c) });
      b.addEventListener('click', function () { state.chip = c; renderChips(); renderLibrary(); });
      box.appendChild(b);
    });
  }
  // shown in the library but not addable yet: Loyalty, until the stamp card is connected
  var COMING_SOON = ['loyalty'];
  function addReason(type) { return COMING_SOON.indexOf(type) !== -1 ? 'soon' : editor.canAdd(type); }
  function renderLibrary() {
    var list = $('st-lib');
    var had = list.contains(document.activeElement) ? document.activeElement.getAttribute('data-type') : null;
    list.textContent = '';
    V3.library().filter(function (s) { return state.chip === 'all' || s.category.indexOf(state.chip) !== -1; }).forEach(function (s) {
      var tx = sectionText(s.type), why = addReason(s.type);
      var note = why === 'soon' ? t('lib_soon') : why === 'only_one' ? t('lib_only_one') : why === 'max_sections' ? t('lib_max') : '';
      // not addable: still focusable (aria-disabled), so the reason can be read
      var item = el('button', { type: 'button', class: 'st-lib__item', title: note || t('sec_add').replace('{label}', tx.label), 'data-type': s.type, 'aria-disabled': why ? 'true' : null }, [
        el('span', { class: 'st-lib__icon' }, [icon('st-t-' + s.type)]),
        el('span', { class: 'st-lib__text' }, [el('strong', { text: tx.label }), el('small', { text: tx.description }), note ? el('span', { class: 'st-lib__badge', 'data-why': why, text: note }) : null]),
        note ? null : el('span', { class: 'st-lib__more', 'aria-hidden': 'true' }, [icon('st-plus')]),
      ]);
      if (!why) item.addEventListener('click', function () { addSection(s.type); });
      list.appendChild(el('li', {}, [item]));
    });
    if (had) { var back = list.querySelector('[data-type="' + had + '"]'); if (back) back.focus(); }
  }
  function sectionSummary(s, empty) {
    var d = s.data || {};
    var v = d.headline || d.title || d.heading || (d.items && d.items[0] && (d.items[0].label || d.items[0].name)) || '';
    // D2.3b-3: "Empty – add content" for a section the preview itself shows as empty (core.js's rule; also when it
    // has a title, e.g. Buttons without buttons: nothing of it is on the public page yet), and only for those
    return empty ? t('sec_empty') : v;
  }
  // D2.3b-3: a section's name as the owner sees it: its type's label, numbered by the current page order when the
  // page holds more than one of that type ("Custom Section 2"). Display only: never stored, the ids stay as they are.
  function sectionName(s, all) {
    var list = all || editor.draft().pages[0].sections, n = 0, at = 0;
    for (var i = 0; i < list.length; i++) if (list[i].type === s.type) { n++; if (list[i].id === s.id) at = n; }
    var base = sectionText(s.type).label;
    return n > 1 && at ? base + ' ' + at : base;
  }
  // D2.3b-3: which sections are empty, by core.js's own rule: the ones its preview draws as the empty-section note
  // (v3-ph-section), so the outline and the preview always agree. Read from the last valid page.
  var EMPTY_MARK = /<section [^>]*data-v3-id="([^"]+)"[^>]*class="[^"]*\bv3-ph-section\b/g;
  function emptyIds() {
    var valid = editor.lastValid(), out = {};
    var r = valid ? V3.renderDesign(valid, { businessName: 'x' }, { preview: true, deals: dealsView }) : null;
    if (!r || !r.ok) return out;
    var m;
    EMPTY_MARK.lastIndex = 0;
    while ((m = EMPTY_MARK.exec(r.html))) out[m[1]] = true;
    return out;
  }
  // D2.3b-4: the empty ids of the current page, worked out once per change (onStoreChange, showDeals clear it) and
  // shared by the Sections list and the editor's guidance: one core render per change, not one per use
  var emptyCache = null;
  function emptyNow() { if (!emptyCache) emptyCache = emptyIds(); return emptyCache; }
  // E3: the sections and fields of the OPEN customer page that still hold its template's example values ({ sectionId: [paths] }),
  // from the page's checked origin (template, language) and the current draft; worked out once per change. Nothing for the
  // sample page, a page without an onboarding origin or an unknown template. Studio-only: never saved, sent or published.
  var exampleCache = null;
  function examplesNow() {
    if (exampleCache) return exampleCache;
    if (!(DEMO_FIELDS && TPL_CATALOG && pageView.current && pageView.state === 'loaded' && pageView.origin)) return {};   // not kept: worked out once the page is open
    try { exampleCache = DEMO_FIELDS.exampleMap(editor.draft(), pageView.origin, TPL_CATALOG, V3); } catch (e) { exampleCache = {}; }
    return exampleCache;
  }
  function exampleFieldsOf(sec) { var m = sec ? examplesNow()[sec.id] : null; return m ? m.slice() : []; }
  // D2.3b-4: the Studio-only guidance for a section (never saved, never sent, never on the public page): only on the
  // owner's open page, only for a section core.js itself shows as empty. Example wording only when the page's checked
  // origin (D2.3b-1) lists the section among those whose example details were left out; nothing is ever guessed
  // from the wording of a text. null: no guidance.
  function guidanceFor(sec) {
    if (!sec || !pageView.current || pageView.state !== 'loaded') return null;
    if (!emptyNow()[sec.id]) return examplesNow()[sec.id] ? { kind: 'demo', text: t('guide_demo') } : null;   // E3
    var ex = pageView.origin && Array.isArray(pageView.origin.exampleSectionIds) && pageView.origin.exampleSectionIds.indexOf(sec.id) !== -1;
    return { kind: ex ? 'example' : 'empty', text: t(ex ? 'guide_example' : 'guide_empty') };
  }
  // D2.3b-3: the Add Custom Section shortcut: available while the page has room (40 sections), else its reason
  function renderCustomButton() {
    var b = $('st-add-custom');
    if (!b) return;
    var why = addReason('text');
    b.setAttribute('aria-disabled', why ? 'true' : 'false');
    b.title = why === 'max_sections' ? t('lib_max') : '';
    var note = $('st-add-custom-why');
    note.textContent = why === 'max_sections' ? t('lib_max') : '';
    note.hidden = !note.textContent;
  }
  function renderOutline() {
    var list = $('st-outline'), a = document.activeElement;
    var had = list.contains(a) ? { id: a.getAttribute('data-id') || a.getAttribute('data-sec'), act: a.getAttribute('data-act') } : null;
    list.textContent = '';
    var all = editor.draft().pages[0].sections, empty = emptyNow(), examples = examplesNow();
    all.forEach(function (s, i) {
      var tx = { label: sectionName(s, all) };     // D2.3b-3: numbered when repeated
      var item = el('button', { type: 'button', class: 'st-outline__item' + (s.hidden ? ' is-hidden' : ''), 'aria-current': String(editor.selected() === s.id), 'data-id': s.id }, [
        el('span', { class: 'st-lib__icon' }, [icon('st-t-' + s.type)]),
        el('span', { class: 'st-lib__text' }, [el('strong', { text: tx.label }), el('small', { class: empty[s.id] ? 'is-empty' : null, text: sectionSummary(s, !!empty[s.id]) }),
          examples[s.id] ? el('span', { class: 'st-ex-badge', 'data-example': '', text: t('ex_badge') }) : null]),   // E3
        s.hidden ? el('span', { class: 'st-lib__more', 'aria-hidden': 'true' }, [icon('st-eye-off')]) : null,
      ]);
      item.addEventListener('click', function () { select(s.id, 'outline'); });
      // the row's actions (Phase C); a disabled one stays focusable with its reason
      var act = function (kind, ic, key, off, why) {
        var name = t(key).replace('{label}', tx.label);
        var b = el('button', { type: 'button', class: 'st-outline__act', 'data-sec': s.id, 'data-act': kind, 'aria-label': name, 'data-tip': why || name, 'aria-description': why || null, 'aria-disabled': off ? 'true' : null },
          [icon(ic), el('span', { class: 'st-outline__actlabel', 'aria-hidden': 'true', text: t('act_' + kind) })]);
        if (!off) b.addEventListener('click', function () { sectionAction(kind, s.id); });
        return b;
      };
      var dupWhy = editor.canDuplicate(s.id);
      var actions = el('span', { class: 'st-outline__actions', role: 'group', 'aria-label': t('sec_actions').replace('{label}', tx.label) }, [
        act('up', 'st-up', 'sec_move_up', i === 0), act('down', 'st-down', 'sec_move_down', i === all.length - 1),
        act('duplicate', 'st-copy', 'sec_duplicate', !!dupWhy, dupWhy === 'not_duplicable' ? t('sec_no_dup').replace('{label}', tx.label) : dupWhy === 'max_sections' ? t('lib_max') : ''),
        act('remove', 'st-trash', 'sec_remove', false),
      ]);
      list.appendChild(el('li', { class: editor.selected() === s.id ? 'is-current' : null }, [item, actions]));
    });
    if (had && had.id) {
      var back = (had.act && list.querySelector('[data-sec="' + had.id + '"][data-act="' + had.act + '"]:not([aria-disabled="true"])')) || list.querySelector('.st-outline__item[data-id="' + had.id + '"]');
      if (back) back.focus();
    }
    renderCustomButton();
  }

  // ── adding, moving, duplicating, removing sections (Phase C) ──
  // the edit panel shows the selected section: on a desktop bring it back if hidden, below 1200 px its drawer
  function openEditor() { if (desktop()) { if (!panels().right) setPanel('right', true); } else openDrawer('st-right'); }
  function pageLanguage() { var s = editor.draft().settings; return (s && (s.language === 'de' || s.language === 'en')) ? s.language : state.lang; }
  function label(id) { var s = editor.section(id); return s ? sectionName(s) : ''; }
  function addSection(type) {
    if (addReason(type)) return;
    var id = editor.addSection(type, editor.selected(), pageLanguage());
    if (!id) { announce(t('sec_failed')); return; }
    setLeftTab('sections');
    select(id, 'outline');
    openEditor();
    var row = $('st-outline').querySelector('.st-outline__item[data-id="' + id + '"]');
    if (row && desktop()) row.focus();
    announce(t('sec_added').replace('{label}', label(id)));
  }
  function moveSection(id, delta) {
    if (!editor.moveSection(id, delta)) return;
    var p = editor.position(id);
    preview.select(editor.selected(), false);
    announce(t('sec_moved').replace('{label}', label(id)).replace('{i}', p.index).replace('{n}', p.total));
  }
  function duplicateSection(id) {
    var copy = editor.duplicateSection(id);
    if (!copy) { announce(t('sec_failed')); return; }
    select(copy, 'outline');
    var row = $('st-outline').querySelector('.st-outline__item[data-id="' + copy + '"]');
    if (row) row.focus();
    announce(t('sec_duplicated').replace('{label}', label(copy)));
  }
  // Asks first when the section holds the owner's content, is the only Hero or has links pointing to it.
  function removeSection(id) {
    var s = editor.section(id);
    if (!s) return;
    var name = label(id), links = editor.linksTo(id), why = [];
    if (!editor.isUntouched(id)) why.push(t('sec_remove_content'));
    if (s.type === 'hero' && editor.count('hero') === 1) why.push(t('sec_remove_last_hero'));
    if (links) why.push(links === 1 ? t('sec_remove_link') : t('sec_remove_links').replace('{n}', links));
    if (why.length && !window.confirm(t('sec_remove_q').replace('{label}', name) + '\n\n' + why.join('\n') + '\n\n' + t('sec_remove_undo'))) return;
    var r = editor.removeSection(id);
    if (!r.ok) { announce(t('sec_failed')); return; }
    var next = editor.selected();
    if (next) {
      inspector.render();
      preview.select(next, false);
      var row = $('st-outline').querySelector('.st-outline__item[data-id="' + next + '"]');
      if (row) row.focus();
    }
    announce(t('sec_removed').replace('{label}', name) + (r.relinked ? t('sec_removed_links').replace('{n}', r.relinked) : ''));
  }
  function sectionAction(kind, id) {
    if (kind === 'up') moveSection(id, -1);
    else if (kind === 'down') moveSection(id, 1);
    else if (kind === 'duplicate') duplicateSection(id);
    else if (kind === 'remove') removeSection(id);
  }
  // Alt + Up / Down in the Sections list (or with nothing focused): move the selected section;
  // Delete in the Sections list: remove it. In the edit panel Alt + arrows stay the item editors' (Buttons, Products, ...).
  function onSectionKey(e) {
    if (e.defaultPrevented || preview.phoneOnly() || !$('st-full').hidden || e.ctrlKey || e.metaKey) return;
    var a = document.activeElement;
    if (a && (a.tagName === 'TEXTAREA' || a.tagName === 'INPUT' || a.tagName === 'SELECT' || a.isContentEditable)) return;
    var id = editor.selected();
    if (!id) return;
    var inList = !!a && $('st-outline').contains(a), nowhere = !a || a === document.body || a === document.documentElement;
    if (e.altKey && !e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && (inList || nowhere)) { e.preventDefault(); moveSection(id, e.key === 'ArrowUp' ? -1 : 1); return; }
    if (!e.altKey && !e.shiftKey && e.key === 'Delete' && inList) {
      var target = a.getAttribute('data-id') || a.getAttribute('data-sec') || id;
      e.preventDefault();
      removeSection(target);
    }
  }
  function setLeftTab(tab) {
    state.leftTab = tab;
    [['sections', 'st-tab-sections', 'st-pane-sections'], ['add', 'st-tab-add', 'st-pane-add']].forEach(function (x) {
      $(x[1]).setAttribute('aria-selected', String(x[0] === tab));
      $(x[2]).hidden = x[0] !== tab;
    });
  }

  // ── selection, editing, Undo / Redo ──
  // from: 'outline' (the preview scrolls to it), 'preview' (clicked there).
  function select(id, from) {
    if (!editor.select(id)) return;
    if (from === 'preview' && state.leftTab !== 'sections') setLeftTab('sections');
    renderOutline();
    inspector.render();
    preview.select(id, from === 'outline');
  }
  // The page as the shared core renders it, from the last valid design: an
  // invalid edit never reaches the preview.
  function pageHtml() {
    var valid = editor.lastValid();
    var name = pageView.current ? pageView.current.name : window.QRAIVY_STUDIO_DEMO.businessName;
    var r = valid ? V3.renderDesign(valid, { businessName: name }, { preview: true, deals: dealsView }) : null;
    if (r && r.ok) prepareShown(r.html);
    return r && r.ok ? markExamples(DEMO_IMAGES.localizeHtml(r.html)) : preview.html();
  }
  // E3: in the preview (and the full preview), a section that still holds example content gets a small neutral "Example"
  // tag in its top right corner (the AI label stays top left) and its links do nothing. Preview only: the public renderer
  // (core.js) is unchanged. ids: section ids as core.js checks them; the tag text is the Studio's own (escaped).
  var EX_CSS = '<style>[data-st-ex]{position:relative}[data-st-ex] a{pointer-events:none;cursor:default}' +
    '.st-ex-tag{position:absolute;top:10px;right:10px;z-index:4;padding:2px 9px;border:1px solid rgba(15,23,42,.22);border-radius:999px;background:#fff;color:#334155;' +
    'font:700 11px/1.5 system-ui,-apple-system,sans-serif;letter-spacing:.05em;text-transform:uppercase;box-shadow:0 1px 3px rgba(0,0,0,.18);pointer-events:none}</style>';
  function markExamples(html) {
    var ids = Object.keys(examplesNow()).filter(function (id) { return /^s_[a-z0-9]{4,16}$/.test(id); });
    if (!ids.length || typeof html !== 'string' || html.indexOf('</head>') === -1) return html;
    var label = String(t('ex_badge')).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }), marked = false;
    ids.forEach(function (id) {
      html = html.replace(new RegExp('<section ([^>]*data-v3-id="' + id + '"[^>]*)>'), function (m, attrs) { marked = true; return '<section data-st-ex="1" ' + attrs + '><span class="st-ex-tag">' + label + '</span>'; });
    });
    return marked ? html.replace('</head>', EX_CSS + '</head>') : html;
  }
  // The page's own starter photos (a template draft's Hero, Gallery, ...): the sandboxed frames cannot load them
  // (studio-demo-images.js), so the Studio page prepares their inline copies, like the demo's, and redraws the
  // preview once they are ready. Each photo is loaded once per visit (prepareImages skips the ones already asked
  // for), so the redraw asks for nothing new and ends there; the redraw always shows the page open at that moment
  // (an answer for a page left meanwhile only refreshes the current one). The design is never changed.
  function prepareShown(html) {
    if (!DEMO_IMAGES.knownUrlsIn || !DEMO_IMAGES.prepareImages) return;
    var urls = DEMO_IMAGES.knownUrlsIn(html);
    if (urls.length) DEMO_IMAGES.prepareImages(urls, function () { if (preview) preview.setHtml(pageHtml(), 0); });
  }
  // The signed-in Clerk session's token (the Deal Builder's mechanism); none without a session.
  function clerkToken() {
    var c = window.Clerk;
    return c && c.session && typeof c.session.getToken === 'function' ? c.session.getToken() : null;
  }
  function showDeals(view) {
    dealsView = view;
    emptyCache = null;                       // D2.3b-4: an Offers section's emptiness follows the deals
    preview.setHtml(pageHtml(), 0);
    inspector.refresh();
  }
  // (Re)load the owner's deals; only the latest answer is shown.
  function loadDeals() {
    if (!dealsData || !dealsData.connected()) return;
    var n = ++dealsLoad;
    showDeals({ state: 'loading', pages: dealsView.pages, page: dealsView.page, items: [], withheld: 0 });
    dealsData.load(dealsView.page).then(function (view) {
      if (n !== dealsLoad) return;
      // the deals of the page open in the editor, when it is one of the owner's pages
      var loaded = view.state === 'live' || view.state === 'none';
      showDeals(loaded && pageView.current ? dealsOf(pageView.current.slug) : view);
    });
  }
  // First load: once the sign-in is known (studio-auth.js); again on a new sign-in.
  function startDeals() {
    if (!dealsData || !dealsData.connected()) return;
    showDeals({ state: 'loading', pages: [], page: '', items: [], withheld: 0 });
    (AUTH ? AUTH.ready() : Promise.resolve()).then(loadDeals);
    if (AUTH) AUTH.onChange(loadDeals);
  }
  // the page whose deals the preview shows (the inspector's choice; not saved)
  function selectDealsPage(slug) {
    var view = dealsData && dealsData.select(slug);
    if (view) showDeals(view);
  }
  // The deals of exactly this page (never another page's: the Deals data
  // falls back to another page when it does not know the slug).
  function dealsOf(slug) {
    var view = dealsData && dealsData.select(slug);
    if (!view) return dealsView;
    return view.page === slug ? view : { state: 'none', pages: view.pages, page: slug, items: [], withheld: 0 };
  }

  // ── the owner's own pages (Phase A: read only, nothing is saved) ──
  // ?slug=… in the address: that page (when it is one of the owner's)
  function requestedSlug() {
    var s = null;
    try { s = new URLSearchParams(window.location.search).get('slug'); } catch (e) { s = null; }
    return s && PAGES && PAGES.SLUG.test(s) ? s : null;
  }
  function rememberSlug(slug) {
    try { var u = new URL(window.location.href); u.searchParams.set('slug', slug); window.history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) {}
  }
  function renderPageBar() {
    var bar = $('st-pagebar');
    if (pageView.state === 'off') { bar.hidden = true; return; }
    bar.hidden = false;
    $('st-top').querySelector('.st-top__title').setAttribute('data-pages', '');
    var sel = $('st-page-select');
    var pages = pageView.pages;
    sel.textContent = '';
    pages.forEach(function (p) { sel.appendChild(el('option', { value: p.slug, text: p.name + (p.live ? '' : t('page_not_live')) })); });
    // nothing chosen while no page of the owner is open (e.g. ?slug of another account's page)
    if (pageView.current) sel.value = pageView.current.slug; else sel.selectedIndex = -1;
    sel.hidden = !pages.length;
    sel.disabled = pageView.state === 'loading';
    var st = pageView.state === 'loaded' && !pageView.current ? 'loading' : pageView.state, msg = '', shown = '';
    if (st === 'loaded' && pageView.current) {
      msg = t(pageView.source === 'draft' ? 'page_loaded_draft' : 'page_loaded_import').replace('{name}', pageView.current.name);
      // short in the bar (the selector already names the page); the full sentence as its title
      shown = t(pageView.source === 'draft' ? 'page_src_draft' : 'page_src_import');
    } else {
      // Studio V3 staging (isolated): no dashboard to send the owner to
      var key = st === 'empty' && ROUTING.isolated ? 'empty_isolated' : st;
      msg = t('page_' + key); shown = t('page_' + key + '_short');
    }
    var status = $('st-page-status');
    status.textContent = shown;
    status.title = msg;
    status.setAttribute('data-state', st);
    $('st-page-retry').hidden = st !== 'error';
    $('st-page-signin').hidden = st !== 'signin' || !(AUTH && AUTH.available());
    // (none on the Studio V3 staging address: isolateNav())
    if ($('st-page-dashboard')) $('st-page-dashboard').hidden = st !== 'empty';
    // (only on the Studio V3 staging address: removed elsewhere in start())
    if ($('st-page-onboard')) $('st-page-onboard').hidden = st !== 'empty';
    renderSave();
  }
  // Back to the sample page: the open customer page (if any) leaves the editor.
  function showSample() {
    hideSavedTip();
    if (!pageView.current) return;
    pageView.current = null;
    pageView.revision = null; pageView.owner = null; pageView.origin = null;
    emptyCache = null; exampleCache = null;
    resetSave();
    // the address no longer names that page (a next account starts from its own pages)
    try { var u = new URL(window.location.href); u.searchParams.delete('slug'); window.history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) {}
    editor.load(window.QRAIVY_STUDIO_DEMO.design);
    select('s_hero01');
    preview.setHtml(pageHtml(), 0);
    // and the deals again under the current sign-in (signed out: none; another account: its own)
    dealsView.page = '';
    loadDeals();
  }
  function showPages(patch) { Object.keys(patch).forEach(function (k) { pageView[k] = patch[k]; }); renderPageBar(); }
  // Open one of the owner's pages in the editor (its saved draft, or the
  // current page converted in memory). Only the latest request counts.
  // force: no question (the owner already chose, e.g. "Load saved version")
  function openPage(slug, force) {
    if (!pagesData) return;
    if (!force && pageView.current && pageView.current.slug !== slug && unsaved() && !window.confirm(t('page_switch_confirm'))) { renderPageBar(); return; }
    var n = ++pageLoad;
    resetSave();
    hideSavedTip();
    pageView.origin = null; exampleCache = null;                  // D2.3b-1: the previous page's origin never carries over
    showPages({ state: 'loading' });
    pagesData.load(slug).then(function (r) {
      if (n !== pageLoad) return;
      if (r.state !== 'loaded') {
        // signed out or no longer this account's page: its content leaves the editor
        if (r.state === 'signin' || r.state === 'forbidden' || r.state === 'notfound') { showSample(); showPages({ state: r.state }); }
        else showPages({ state: 'error' });
        return;
      }
      if (!editor.load(r.design)) { showPages({ state: 'invalid' }); return; }
      pageView.current = r.page;
      pageView.revision = r.source === 'draft' ? r.revision : null;
      pageView.owner = sessionUser();
      pageView.origin = r.origin || null;
      emptyCache = null; exampleCache = null;
      saveView.savedAt = r.savedAt;
      showPages({ state: 'loaded', source: r.source });
      setLeftTab('sections');
      rememberSlug(r.page.slug);
      var first = editor.sectionIds()[0];
      if (first) select(first);
      preview.setHtml(pageHtml(), 0);
      // the Deals / Offers preview follows the open page
      dealsView.page = r.page.slug;
      showDeals(dealsOf(r.page.slug));
    });
  }
  // List the owner's pages; open ?slug=… or else the most recently changed one.
  // No page is ever created here.
  function listPages() {
    if (!pagesData || !pagesData.connected()) return;
    var n = ++pageLoad;
    showPages({ state: 'loading' });
    pagesData.list().then(function (r) {
      if (n !== pageLoad) return;
      var known = function (s) { return r.pages.some(function (p) { return p.slug === s; }); };
      // signed out, another account, no pages or a failure: no previous
      // customer's page stays in the editor (the sample page instead)
      if (r.state !== 'ready' || (pageView.current && !known(pageView.current.slug))) showSample();
      if (r.state !== 'ready') { showPages({ state: r.state === 'notfound' ? 'error' : r.state, pages: r.pages }); return; }
      pageView.pages = r.pages;
      var want = requestedSlug();
      if (want && !known(want)) { showSample(); showPages({ state: 'notfound' }); return; }
      // the same account again (a new session): the open page stays as it is, unsaved changes too
      if (pageView.current && known(pageView.current.slug) && (!want || want === pageView.current.slug)) { showPages({ state: 'loaded' }); return; }
      openPage(want || (pageView.current && known(pageView.current.slug) ? pageView.current.slug : r.pages[0].slug));
    });
  }
  function startPages() {
    if (!pagesData || !pagesData.connected()) return;
    showPages({ state: 'loading' });
    (AUTH ? AUTH.ready() : Promise.resolve()).then(listPages);
    if (AUTH) AUTH.onChange(function () { accountChanged(); listPages(); });
  }
  // The signed-in account (the session's user; the session itself when Clerk does not say).
  function sessionUser() {
    var c = window.Clerk;
    if (!c || !c.session) return null;
    return (c.user && c.user.id) || (c.session.user && c.session.user.id) || 'session:' + c.session.id;
  }
  // Signed out, session expired or another account: the open customer page,
  // its unsaved changes and the previous account's deals leave the Studio at
  // once, before anything new is loaded. The same account keeps its page.
  function accountChanged() {
    var who = sessionUser();
    if (who && pageView.current && who === pageView.owner) return;
    discardCustomer();
  }
  function discardCustomer() {
    hideSavedTip();
    saveGen++;
    dealsLoad++;
    pageView.pages = [];
    pageView.origin = null; exampleCache = null;                  // D2.3b-1: signed out / another account: the page's origin goes with it
    // nothing of this account is open any more; the next account's pages follow (listPages)
    if (pageView.state === 'loaded') pageView.state = 'loading';
    dealsView = { state: dealsData && dealsData.connected() ? 'loading' : 'sample', pages: [], page: '', items: [], withheld: 0 };
    if (pageView.current) showSample(); else showDeals(dealsView);
    renderPageBar();
  }

  // ── Save Draft (Phase B) ──
  function ownerPageOpen() { return !!(pagesData && pageView.current && pageView.state === 'loaded'); }
  // Image Phase 2 (Hero): an image can be uploaded only for the signed-in owner's open page (never the sample page).
  // The upload stores the picture only; the inspector puts its address into the design like any other edit
  // (Undo, Unsaved changes, Save Draft). An answer for a page or account that is no longer open is dropped ('stale').
  function canUploadImage() { return ownerPageOpen() && typeof pagesData.uploadImage === 'function'; }
  function uploadImage(file) {
    if (!canUploadImage()) return Promise.resolve({ state: 'nopage' });
    var slug = pageView.current.slug, owner = pageView.owner;
    return pagesData.uploadImage(slug, file).then(function (r) {
      if (!pageView.current || pageView.current.slug !== slug || pageView.owner !== owner || pageView.state !== 'loaded') return { state: 'stale' };
      return r;
    });
  }
  function unsaved() { return !!(pageView.current && (editor.dirty() || saveView.busy)); }
  function canSave() { return ownerPageOpen() && !saveView.busy && editor.dirty() && editor.isValid(); }
  function resetSave() { saveGen++; saveView = { state: 'idle', busy: false, savedAt: null, invalid: false }; }
  function timeOf(iso) {
    var d = iso ? new Date(iso) : null;
    if (!d || isNaN(d.getTime())) return '';
    try { return d.toLocaleTimeString(state.lang === 'de' ? 'de-DE' : 'en-GB', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
  }
  function saveState() {
    if (!ownerPageOpen()) return '';
    if (saveView.busy) return 'saving';
    if (saveView.state === 'conflict') return 'conflict';
    if (editor.dirty()) return saveView.state === 'error' ? 'failed' : 'unsaved';
    return pageView.source === 'draft' ? 'saved' : '';
  }
  function renderSave() {
    var btn = $('st-save-btn'), ok = canSave();
    btn.disabled = !ok;
    btn.setAttribute('aria-disabled', String(!ok));
    btn.title = !ownerPageOpen() ? t('save_no_page') : !editor.isValid() ? t('save_invalid') : t('save_hint');
    var st = saveState(), box = $('st-save-status');
    box.hidden = !st;
    box.setAttribute('data-state', st);
    box.textContent = st ? t('save_' + st) : '';
    box.title = st === 'saved' ? t('save_saved_long').replace('{time}', timeOf(saveView.savedAt)).replace('  ', ' ')
      : st === 'failed' ? t(saveView.invalid ? 'save_invalid_long' : 'save_failed_long') : st === 'conflict' ? t('conflict_text') : st ? t('save_' + st + '_long') : '';
    $('st-conflict').hidden = st !== 'conflict';
    // the demo design is labelled as such while none of the owner's pages is open
    $('st-sample').hidden = !!pageView.current;
    renderDeleteItem();
  }
  // ── Delete draft: the open page when it is one of the owner's UNPUBLISHED drafts (the server checks owner, draft status,
  // published version and revision again); asked first in a modal dialog, Cancel focused; never a live page ──
  var deleting = false;
  function canDelete() { return !!(ownerPageOpen() && pageView.current && pageView.current.live === false && pagesData && pagesData.remove && !saveView.busy && !deleting); }
  function renderDeleteItem() {
    var b = $('st-delete-draft'), sep = $('st-delete-sep');
    if (!b) return;
    var shown = !!(ownerPageOpen() && pageView.current && pageView.current.live === false && pagesData && pagesData.remove);
    b.hidden = !shown; if (sep) sep.hidden = !shown;
    b.disabled = !canDelete();
  }
  var deleteFrom = null;
  function askDelete() {
    var dlg = $('st-delete');
    if (!canDelete() || !dlg || dlg.open) return;
    var menu = $('st-more-menu'); menu.hidden = true; $('st-more-btn').setAttribute('aria-expanded', 'false');
    deleteFrom = { slug: pageView.current.slug, name: pageView.current.name, revision: pageView.revision, owner: pageView.owner, gen: saveGen };
    $('st-delete-name').textContent = t('delete_name').replace('{name}', deleteFrom.name);
    $('st-delete-err').hidden = true; $('st-delete-err').textContent = '';
    $('st-delete-confirm').disabled = false; $('st-delete-cancel').disabled = false; $('st-delete-confirm').textContent = t('delete_confirm');
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    $('st-delete-cancel').focus();
  }
  function closeDelete() {
    var dlg = $('st-delete');
    if (deleting) return;
    if (dlg && dlg.open) { if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open'); }
    deleteFrom = null;
    $('st-more-btn').focus();
  }
  function confirmDelete() {
    var from = deleteFrom;
    if (!from || deleting || !pageView.current || pageView.current.slug !== from.slug || pageView.owner !== from.owner) { closeDelete(); return; }
    deleting = true;
    $('st-delete-confirm').disabled = true; $('st-delete-cancel').disabled = true; $('st-delete-confirm').textContent = t('delete_busy');
    $('st-delete-err').hidden = true;
    renderDeleteItem();
    pagesData.remove(from.slug, from.revision).then(function (r) {
      deleting = false;
      // another account meanwhile: this answer no longer applies here
      if (pageView.owner !== from.owner) { closeDelete(); return; }
      if (r.state !== 'deleted') {
        var key = r.state === 'conflict' ? 'delete_conflict' : r.state === 'not_draft' ? 'delete_not_draft' : r.state === 'signin' ? 'delete_signin' : 'delete_failed';
        $('st-delete-err').textContent = t(key); $('st-delete-err').hidden = false;
        $('st-delete-cancel').disabled = false; $('st-delete-confirm').textContent = t('delete_confirm');
        $('st-delete-confirm').disabled = r.state === 'conflict' || r.state === 'not_draft';   // only an error may be retried
        $('st-delete-cancel').focus();
        renderDeleteItem();
        return;
      }
      // gone: out of the list at once, the next page opened (its unsaved state is this draft's, gone with it), or the sample page
      var dlg = $('st-delete');
      if (dlg && dlg.open) { if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open'); }
      deleteFrom = null;
      pageView.pages = pageView.pages.filter(function (p) { return p.slug !== from.slug; });
      announce(t('delete_done').replace('{name}', from.name));
      if (pageView.pages.length) openPage(pageView.pages[0].slug, true);
      else { showSample(); showPages({ state: 'empty', pages: [] }); }
      $('st-more-btn').focus();
    });
  }
  // the saved tip: shown after a successful Save Draft of one of the owner's unpublished drafts (where Delete draft is: the ⋮
  // menu), for SAVED_TIP_MS; gone at once on the next save, a page switch, the sample page or an account change
  var SAVED_TIP_MS = 6000, savedTipTimer = null;
  function hideSavedTip() { clearTimeout(savedTipTimer); savedTipTimer = null; var n = $('st-saved-tip'); if (n) n.hidden = true; }
  function showSavedTip() {
    var n = $('st-saved-tip');
    if (!n || !pageView.current || pageView.current.live !== false) return false;
    hideSavedTip();
    n.hidden = false;
    savedTipTimer = setTimeout(hideSavedTip, SAVED_TIP_MS);
    return true;
  }
  function saveDraft() {
    if (!canSave()) return;
    hideSavedTip();
    editor.endMerge();
    var snap = editor.snapshot(), slug = pageView.current.slug, gen = saveGen;
    saveView.busy = true;
    renderSave();
    pagesData.save(slug, JSON.parse(snap), pageView.revision).then(function (r) {
      // another page or account meanwhile: this answer no longer applies
      if (gen !== saveGen || !pageView.current || pageView.current.slug !== slug) return;
      saveView.busy = false;
      if (r.state === 'saved') {
        pageView.revision = r.revision;
        pageView.source = 'draft';
        editor.markSaved(snap);
        saveView.state = 'saved'; saveView.savedAt = r.savedAt; saveView.invalid = false;
        renderPageBar();
        if (!showSavedTip()) announce(t('save_saved'));   // the tip (role=status) is announced itself
        return;
      }
      if (r.state === 'signin' || r.state === 'forbidden' || r.state === 'notfound') {
        // the session ended or the page is no longer this account's: it leaves the editor
        discardCustomer();
        showPages({ state: r.state });
        return;
      }
      // a conflict or a failure: the editor keeps every change
      saveView.state = r.state === 'conflict' ? 'conflict' : 'error';
      saveView.invalid = r.state === 'invalid';
      renderSave();
      announce(t(r.state === 'conflict' ? 'conflict_text' : 'save_failed'));
    });
  }
  // the newer saved version replaces the editor's (after asking, when there are changes)
  function loadSavedVersion() {
    if (!pageView.current) return;
    if (editor.dirty() && !window.confirm(t('conflict_load_confirm'))) return;
    openPage(pageView.current.slug, true);
  }
  // the changes stay in the editor; the next save is checked against the saved revision again
  function keepEditing() {
    saveView.state = 'idle';
    renderSave();
    $('st-save-btn').focus();
  }
  function onBeforeUnload(e) {
    if (leaving || !unsaved()) return undefined;
    e.preventDefault();
    e.returnValue = '';
    return '';
  }
  // Sign Out in the sidebar (admin-shell.js): asks first when there are unsaved
  // changes; then the customer's content leaves the Studio before the sign-out.
  function onSignOutClick(e) {
    var out = e.target && e.target.closest ? e.target.closest('#sb-signout') : null;
    if (!out) return;
    if (unsaved() && !window.confirm(t('signout_confirm'))) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    leaving = true;
    discardCustomer();
    // Studio V3 staging (isolated): there is no login.html (the sidebar's own target); back to the Studio
    if (ROUTING.isolated) {
      e.preventDefault();
      e.stopImmediatePropagation();
      var back = function () { window.location.href = 'studio.html'; };
      try { if (window.Clerk && window.Clerk.signOut) { Promise.resolve(window.Clerk.signOut()).then(back, back); return; } } catch (err) {}
      back();
    }
  }
  // Studio V3 staging (isolated, studio-routing.js): that deployment serves the
  // Studio files only, so the links to the other Admin pages (dashboard,
  // analytics, deals, …) would end in a 404: they are removed there. Sign Out
  // and the Studio itself stay. Every other address keeps its links.
  function isolateNav() {
    var gone = document.querySelectorAll('#sidebar a.sb-item, #st-back, #st-page-dashboard, #st-unavailable a');
    for (var i = 0; i < gone.length; i++) gone[i].parentNode.removeChild(gone[i]);
    var tabs = document.querySelectorAll('#sidebar .sb-tab');
    for (var j = 0; j < tabs.length; j++) if (!tabs[j].querySelector('a')) tabs[j].parentNode.removeChild(tabs[j]);
  }
  function historyButtons() {
    $('st-undo-btn').disabled = !editor.canUndo();
    $('st-redo-btn').disabled = !editor.canRedo();
  }
  // the approved notice while anything is invalid: the preview keeps the last valid version
  function staleNote() { $('st-stale').hidden = editor.isValid(); }
  function announce(msg) { var n = $('st-live'); n.textContent = ''; setTimeout(function () { n.textContent = msg; }, 30); }
  function onStoreChange(kind, info) {
    if (kind === 'select') return;
    emptyCache = null; exampleCache = null;  // D2.3b-4 / E3: the page changed: its empty sections and example values are worked out again
    // Undo / Redo and list changes (add, move, remove) rebuild the inspector
    if (kind === 'history' || info.structure) inspector.render(); else inspector.refresh();
    staleNote();
    renderOutline();
    renderLibrary();
    historyButtons();
    renderSave();
    // typing: one preview update after a short pause; anything else at once
    preview.setHtml(pageHtml(), info.typing ? 150 : 0);
  }
  function undo() { if (editor.undo()) announce(t('undone')); }
  function redo() { if (editor.redo()) announce(t('redone')); }
  // Ctrl / Cmd + Z, Shift + Ctrl / Cmd + Z, Ctrl + Y. In a text field the
  // browser's own text undo applies; on phones nothing is edited.
  function onKey(e) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    var k = String(e.key || '').toLowerCase();
    // Ctrl / Cmd + S: Save Draft (also while typing in a field); never the browser's "Save page"
    if (k === 's' && !e.shiftKey) { e.preventDefault(); if ($('st-full').hidden) saveDraft(); return; }
    if (preview.phoneOnly()) return;
    if (k !== 'z' && k !== 'y') return;
    var a = document.activeElement;
    if (a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && /^(text|number|search|url|email|tel)$/.test(a.type)) || a.isContentEditable)) return;
    if (!$('st-full').hidden) return;
    e.preventDefault();
    if (k === 'y' || e.shiftKey) redo(); else undo();
  }

  // ── templates strip ──
  function renderTemplates() {
    var list = $('st-templates-list'); list.textContent = '';
    TEMPLATES.forEach(function (tp, i) {
      var tx = tp[state.lang] || tp.en;
      var b = el('button', { type: 'button', class: 'st-tpl ' + tp.cls, 'aria-current': String(tp.id === 'local'), title: t('add_later') }, [
        el('span', { class: 'st-tpl__thumb', 'aria-hidden': 'true' }, [el('b', { text: tp.thumb }), el('span')]),
        el('strong', { text: (i + 1) + '. ' + tx[0] }), el('small', { text: tx[1] })]);
      list.appendChild(el('li', {}, [b]));
    });
    // Open by default on desktops (as in the mockup); on tablets and phones the
    // preview comes first, so the strip starts collapsed unless it was opened.
    var kept = store(TEMPLATES_KEY);
    var open = kept ? kept === 'open' : !(window.matchMedia && window.matchMedia('(max-width: 1199px), (max-height: 899px)').matches);
    $('st-templates-toggle').setAttribute('aria-expanded', String(open));
    list.hidden = !open;
  }

  // ── desktop panels: each can be hidden on its own (remembered) ──
  function desktop() { return !(window.matchMedia && window.matchMedia('(max-width: 1199px)').matches); }
  function panels() { try { var p = JSON.parse(store(PANELS_KEY) || '{}'); return { left: p.left !== false, right: p.right !== false }; } catch (e) { return { left: true, right: true }; } }
  function applyPanels() {
    var p = panels();
    $('st-work').classList.toggle('no-left', !p.left);
    $('st-work').classList.toggle('no-right', !p.right);
    preview.fit();
  }
  function setPanel(side, shown) { var p = panels(); p[side] = shown; store(PANELS_KEY, JSON.stringify(p)); applyPanels(); }

  // The sidebar account in local and preview mode: nobody is signed in, say
  // so plainly.
  function localAccount() {
    if (ROUTING.mode !== 'local' && ROUTING.mode !== 'preview') return;
    var n = $('sb-username'), a = $('sb-avatar'), role = document.querySelector('#sidebar .sb-user-role');
    if (n) n.textContent = t(ROUTING.mode === 'preview' ? 'preview_account' : 'local_account');
    if (a) a.textContent = 'Q';
    if (role) role.textContent = t('not_signed_in');
  }

  // ── drawers (below 1200 px) and menus ──
  function closeDrawers() {
    ['st-left', 'st-right'].forEach(function (id) { $(id).classList.remove('is-open'); });
    $('st-scrim').hidden = true;
  }
  function openDrawer(id) {
    closeDrawers();
    $(id).classList.add('is-open');
    $('st-scrim').hidden = false;
  }
  function bindUi() {
    $('st-tab-sections').addEventListener('click', function () { setLeftTab('sections'); });
    $('st-tab-add').addEventListener('click', function () { setLeftTab('add'); });
    // D2.3b-3: Add Custom Section: the same add as the library's Custom Section (below the selected section, selected, its editor opened)
    $('st-add-custom').addEventListener('click', function () { if (addReason('text')) { announce(t('lib_max')); return; } addSection('text'); });
    $('st-add-section').addEventListener('click', function () {
      setLeftTab('add');
      var first = $('st-lib').querySelector('.st-lib__item:not([aria-disabled="true"])') || $('st-lib').querySelector('.st-lib__item');
      if (first) first.focus();
    });
    var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-insp]'));
    var setInsp = function (b) { state.insp = b.getAttribute('data-insp'); inspTabs(); inspector.render(); };
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { setInsp(b); });
      // arrow keys move between the tabs (ARIA tabs)
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var n = tabs[(i + d + tabs.length) % tabs.length];
        n.focus(); setInsp(n);
      });
    });
    document.querySelectorAll('button[data-device]').forEach(function (b) { b.addEventListener('click', function () { preview.setDevice(b.getAttribute('data-device')); deviceButtons(); }); });
    $('st-undo-btn').addEventListener('click', undo);
    $('st-redo-btn').addEventListener('click', redo);
    document.addEventListener('keydown', onKey);
    document.addEventListener('keydown', onSectionKey);
    $('st-save-btn').addEventListener('click', saveDraft);
    $('st-conflict-load').addEventListener('click', loadSavedVersion);
    $('st-conflict-keep').addEventListener('click', keepEditing);
    window.addEventListener('beforeunload', onBeforeUnload);
    // capture: before the sidebar's own Sign Out handler
    document.addEventListener('click', onSignOutClick, true);
    // Below 1200 px these open the drawers; on a desktop they bring a hidden panel back.
    $('st-open-left').addEventListener('click', function () { if (desktop()) setPanel('left', true); else openDrawer('st-left'); });
    $('st-open-right').addEventListener('click', function () { if (desktop()) setPanel('right', true); else openDrawer('st-right'); });
    $('st-collapse-left').addEventListener('click', function () { setPanel('left', false); $('st-open-left').focus(); });
    $('st-collapse-right').addEventListener('click', function () { setPanel('right', false); $('st-open-right').focus(); });
    $('st-scrim').addEventListener('click', closeDrawers);
    document.querySelectorAll('[data-close-drawer]').forEach(function (b) { b.addEventListener('click', closeDrawers); });
    $('st-templates-toggle').addEventListener('click', function () {
      var open = $('st-templates-toggle').getAttribute('aria-expanded') !== 'true';
      store(TEMPLATES_KEY, open ? 'open' : 'collapsed');
      renderTemplates();
      preview.fit();
    });
    var more = $('st-more-btn'), menu = $('st-more-menu');
    more.addEventListener('click', function (e) {
      e.stopPropagation();
      menu.hidden = !menu.hidden;
      more.setAttribute('aria-expanded', String(!menu.hidden));
      if (!menu.hidden) { var cur = menu.querySelector('[data-theme-pref][aria-checked="true"]') || menu.querySelector('button:not(:disabled)'); if (cur) cur.focus(); }
    });
    document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) { menu.hidden = true; more.setAttribute('aria-expanded', 'false'); } });
    // Delete draft: the menu item asks first; Cancel, Escape or a click outside the box delete nothing
    if ($('st-delete-draft')) {
      $('st-delete-draft').addEventListener('click', function (e) { e.stopPropagation(); askDelete(); });
      $('st-delete-cancel').addEventListener('click', closeDelete);
      $('st-delete-confirm').addEventListener('click', confirmDelete);
      $('st-delete').addEventListener('cancel', function (e) { e.preventDefault(); closeDelete(); });
      $('st-delete').addEventListener('click', function (e) { if (e.target === $('st-delete')) closeDelete(); });
    }
    // full size: the plain page (sandboxed with no permissions, no Studio script)
    $('st-preview-btn').addEventListener('click', function () { $('st-full-frame').srcdoc = pageHtml(); $('st-full').hidden = false; $('st-full-close').focus(); });
    $('st-full-close').addEventListener('click', function () { $('st-full').hidden = true; $('st-preview-btn').focus(); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!$('st-full').hidden) { $('st-full').hidden = true; return; }
      if (!menu.hidden) { menu.hidden = true; more.setAttribute('aria-expanded', 'false'); more.focus(); return; }
      closeDrawers();
    });
    var resizeTimer = null;
    var onResize = function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(function () { preview.render(); if (window.innerWidth >= 1200) closeDrawers(); }, 80); };
    window.addEventListener('resize', onResize);
    if (window.ResizeObserver) new ResizeObserver(function () { preview.fit(); }).observe($('st-canvas'));
  }

  function inspTabs() { document.querySelectorAll('[data-insp]').forEach(function (b) { var on = b.getAttribute('data-insp') === state.insp; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; }); }
  function deviceButtons() { document.querySelectorAll('button[data-device]').forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-device') === preview.device())); }); }

  function renderAll() {
    state.lang = lang();
    applyTexts();
    renderChips(); renderLibrary(); renderOutline(); inspTabs(); inspector.render(); renderTemplates();
    localAccount();
    renderPageBar();
  }

  // The builder workspace: on this page the QRAIVY sidebar starts as its icon
  // rail. The Studio keeps that state itself and never writes 'sb-collapsed'
  // (every other Admin page's remembered setting); the sidebar's own toggle
  // switches it here without storing anything. Phones: the sidebar is a drawer.
  function builderSidebar() {
    var sb = $('sidebar');
    if (!sb || !window.matchMedia) return;
    var collapsed = true, phone = window.matchMedia('(max-width: 768px)');
    var apply = function () {
      if (phone.matches) return;
      sb.classList.toggle('collapsed', collapsed);
      document.body.classList.toggle('sb-collapsed', collapsed);
      preview.fit();
    };
    apply();
    // capture: before admin-shell's own toggle handler (which would store the choice)
    document.addEventListener('click', function (e) {
      if (!(e.target && e.target.closest && e.target.closest('#sb-toggle')) || phone.matches) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      collapsed = !collapsed;
      apply();
    }, true);
    // admin-shell re-applies the stored setting when the window crosses its breakpoints: the Studio's state wins
    ['(max-width: 1099px)', '(max-width: 768px)'].forEach(function (q) {
      var m = window.matchMedia(q), f = function () { setTimeout(apply, 0); };
      if (m.addEventListener) m.addEventListener('change', f); else if (m.addListener) m.addListener(f);
    });
  }

  function start() {
    bindTheme();
    state.lang = lang();
    // the onboarding exists on the Studio V3 staging address only (isolated, onboarding-shell.js)
    var onboard = $('st-page-onboard');
    if (onboard && !ROUTING.isolated) onboard.parentNode.removeChild(onboard);
    if (ROUTING.blocked || !V3 || !STORE || !PREVIEW || !INSPECTOR) {
      $('st-app').setAttribute('data-unavailable', '');
      $('st-unavailable').hidden = false;
      applyTexts();
      return;
    }
    // preview mode: the same Studio with its own label (texts follow the language)
    if (ROUTING.mode === 'preview') $('st-mode').setAttribute('data-st', 'preview_mode');
    var demo = window.QRAIVY_STUDIO_DEMO;
    editor = STORE.createStore({ design: demo.design, validate: V3.validateDesign, starter: V3.starter, maxPerPage: V3.MAX_PER_PAGE, maxSections: V3.LIMITS.sections, rowLists: V3.ROW_LISTS });
    editor.select('s_hero01');
    preview = PREVIEW.createPreview({ canvas: $('st-canvas'), title: function (d) { return t(d); },
      // a click in the preview selects that section (not on phones: preview only)
      onSelect: function (id) { if (!preview.phoneOnly() && id !== editor.selected()) select(id, 'preview'); },
      // the device buttons follow the preview's own choice (phone-first, Phase C.1)
      onLayout: function () { if (preview) deviceButtons(); } });
    inspector = INSPECTOR.createInspector({ box: $('st-fields'), note: $('st-note'), kind: $('st-kind'), store: editor, V3: V3, el: el, icon: icon,
      lang: function () { return state.lang; }, tab: function () { return state.insp; }, t: t, fieldLabel: fieldLabel,
      sectionLabel: function (type) { return sectionText(type).label; }, sectionName: function (sec) { return sectionName(sec); }, guidance: guidanceFor, announce: announce, brand: pageBrand, exampleFields: exampleFieldsOf,
      displaySrc: DEMO_IMAGES.displaySrc, aiLabel: function (u) { return DEMO_IMAGES.localSrc(u) ? DEMO_IMAGES.AI_LABEL : ''; },
      canUploadImage: canUploadImage, uploadImage: uploadImage,
      deals: function () { return dealsView; }, selectDealsPage: selectDealsPage, retryDeals: loadDeals,
      signIn: function () { return !!(AUTH && AUTH.signIn()); }, dealBuilder: ROUTING.isolated ? null : ROUTING.builder || 'deals.html' });
    if (DEALS) dealsData = DEALS.createDealsData({ api: ROUTING.api, getToken: clerkToken, starters: (window.QRAIVY_DEAL_STARTER_IMAGES || {}).images });
    if (PAGES) pagesData = PAGES.createPagesData({ api: ROUTING.api, getToken: clerkToken });
    $('st-page-select').addEventListener('change', function () { openPage($('st-page-select').value); });
    $('st-page-retry').addEventListener('click', listPages);
    $('st-page-signin').addEventListener('click', function () { if (AUTH) AUTH.signIn(); });
    // the trusted Gallery controller (js/lpV3/gallery-nav.js, loaded by
    // studio.html): its fixed code for the sandboxed frames, which load
    // nothing themselves; without it: no buttons, swipe and the hint remain
    if (window.QraivyGalleryNav) preview.setNavScript(window.QraivyGalleryNav.source);
    preview.setHtml(pageHtml(), 0);
    // the demo photos as inline images for the sandboxed frames; once ready, show them
    if (DEMO_IMAGES.prepare) DEMO_IMAGES.prepare(function () { preview.setHtml(pageHtml(), 0); });
    preview.select(editor.selected(), false);
    renderAll();
    setLeftTab(state.leftTab);
    bindUi();
    if (ROUTING.isolated) isolateNav();
    builderSidebar();
    editor.onChange(onStoreChange);
    historyButtons();
    staleNote();
    renderSave();
    applyPanels();
    preview.render();
    deviceButtons();
    startPages();
    startDeals();
    window.QraivyStudio = { state: state, editor: editor, preview: preview, // for local inspection only
      origin: function () { return pageView.origin ? JSON.parse(JSON.stringify(pageView.origin)) : null; } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
