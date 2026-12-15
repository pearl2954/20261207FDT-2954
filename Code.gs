/**
 * 2954 Frostdragon Tyrant Teams
 * Migrate the existing multilingual form in place and normalize its responses.
 * Validate the original routes and questions, add sections, then update
 * Responses_EN and the dashboards in the form's linked spreadsheet.
 */

const CFG = {
  ACTIVE_FORM_ID: '1WO_ceaFaf-_nqHOob_TPMhRppF4ctVCX4oXBZsRvHec',
  OUTPUT_SHEET: 'Responses_EN'
};

const ROSTER_SHEET = 'Player Roster';
const ROSTER_HEADER_ROW = 4;

const LANGS = [
  { code: 'en', label: 'English', locale: 'en' },
  { code: 'zh-TW', label: '繁體中文', locale: 'zh-TW' },
  { code: 'ko', label: '한국어', locale: 'ko' },
  { code: 'pl', label: 'Polski', locale: 'pl' },
  { code: 'tr', label: 'Türkçe', locale: 'tr' },
  { code: 'de', label: 'Deutsch', locale: 'de' },
  { code: 'it', label: 'Italiano', locale: 'it' },
  { code: 'es', label: 'Español', locale: 'es' },
  { code: 'fr', label: 'Français', locale: 'fr' },
  { code: 'ar', label: 'العربية', locale: 'ar' }
];

const SECTION_STARTS = [0, 3, 8, 15];
const SECTION_TITLES = {
  en: ['Player Identity', 'Battle Availability', 'Troop Strength', 'Heroes & Battle Support'],
  'zh-TW': ['玩家資料', '戰鬥出席時間', '部隊實力', '英雄與戰鬥支援'],
  ko: ['플레이어 정보', '전투 참여 가능 시간', '병력 전력', '영웅 및 전투 지원'],
  pl: ['Dane gracza', 'Dostępność podczas bitwy', 'Siła oddziałów', 'Bohaterowie i wsparcie bojowe'],
  tr: ['Oyuncu Bilgileri', 'Savaşa Katılım Durumu', 'Birlik Gücü', 'Kahramanlar ve Savaş Desteği'],
  de: ['Spielerdaten', 'Verfügbarkeit für die Schlacht', 'Truppenstärke', 'Helden und Kampfunterstützung'],
  it: ['Dati del giocatore', 'Disponibilità per la battaglia', 'Forza delle truppe', 'Eroi e supporto in battaglia'],
  es: ['Datos del jugador', 'Disponibilidad para la batalla', 'Fuerza de las tropas', 'Héroes y apoyo en batalla'],
  fr: ['Informations du joueur', 'Disponibilité pour la bataille', 'Puissance des troupes', 'Héros et soutien au combat'],
  ar: ['بيانات اللاعب', 'التفرغ للمعركة', 'قوة القوات', 'الأبطال ودعم المعركة']
};

/**
 * Values in this list are kept unchanged in all languages.
 * Review localized game terminology before publishing.
 */
const LOCKED_TERMS = [
  'Frostdragon Tyrant', 'T11 (Helios)', 'T10 (Apex)',
  'FC1-5', 'FC6', 'FC7', 'FC8', 'FC9', 'FC10',
  'Furnace 30 or below', 'Auto-Help', 'Discord', 'Labyrinth',
  'Jessie', 'Jasser', 'Seo-Yoon', 'Jeronimo', 'Reina', 'Norah',
  'Philly', 'Patrick', 'Gatot', 'Renee', 'Hendrik',
  'AoA', 'BDE', 'IRS', 'LIL', 'NEW', 'FDT', 'TAL'
];

const SPECS = [
  {
    key: 'playerName',
    type: 'TEXT',
    title: 'What is your in-game name?',
    required: true
  },
  {
    key: 'gameId',
    type: 'TEXT',
    title: 'What is your game ID?',
    required: true
  },
  {
    key: 'alliance',
    type: 'LIST',
    title: 'Alliance',
    required: false,
    preserve: true,
    choices: ['AoA', 'BDE', 'IRS', 'LIL', 'NEW', 'Other']
  },
  {
    key: 'availability',
    type: 'MULTIPLE_CHOICE',
    title: 'What is your availability for the battle on October 25?',
    required: true,
    choices: [
      'Whole battle (11:00 - 17:00 UTC)',
      'Partial availability/on-and-off',
      'Unsure but will update leadership later'
    ]
  },
  {
    key: 'resources',
    type: 'MULTIPLE_CHOICE',
    title: 'How many resources do you have for the battle?',
    required: true,
    choices: [
      '3-5 billion meat and wood, 1 billion coal and 500 million iron or more',
      '2-3 billion meat and wood, 0.5 -1 billion coal, and 300-500 million iron',
      'less than 2 billion resources'
    ]
  },
  {
    key: 'gems',
    type: 'MULTIPLE_CHOICE',
    title: 'How many gems do you have for the battle?',
    required: true,
    choices: [
      '200,000 gems or more',
      'at least 100,000 gems',
      'less than 100,000 gems'
    ]
  },
  {
    key: 'discord',
    type: 'MULTIPLE_CHOICE',
    title: 'Are you available to join Voice Chat on Discord?',
    required: true,
    choices: [
      'Yes, listen & talk',
      'Yes, listen only',
      'Maybe',
      'Unavailable'
    ]
  },
  {
    key: 'autoHelp',
    type: 'MULTIPLE_CHOICE',
    title: 'Do you have Auto-Help (from the Monthly Value Card)?',
    required: false,
    choices: ['Yes', 'No']
  },
  {
    key: 'labyrinthScore',
    type: 'TEXT',
    title: 'Total Labyrinth Score',
    required: false
  },
  {
    key: 'infantryFC',
    type: 'LIST',
    title: 'Infantry FC Level',
    required: true,
    preserve: true,
    choices: [
      'Furnace 30 or below', 'FC1-5', 'FC6', 'FC7', 'FC8', 'FC9', 'FC10'
    ]
  },
  {
    key: 'infantryTier',
    type: 'LIST',
    title: 'Infantry Troop Tier',
    required: true,
    preserve: true,
    choices: ['T10 (Apex)', 'T11 (Helios)']
  },
  {
    key: 'lancerFC',
    type: 'LIST',
    title: 'Lancer FC Level',
    required: true,
    preserve: true,
    choices: [
      'Furnace 30 or below', 'FC1-5', 'FC6', 'FC7', 'FC8', 'FC9', 'FC10'
    ]
  },
  {
    key: 'lancerTier',
    type: 'LIST',
    title: 'Lancer Troop Tier',
    required: true,
    preserve: true,
    choices: ['T10 (Apex)', 'T11 (Helios)']
  },
  {
    key: 'marksmenFC',
    type: 'LIST',
    title: 'Marksmen FC Level',
    required: true,
    preserve: true,
    choices: [
      'Furnace 30 or below', 'FC1-5', 'FC6', 'FC7', 'FC8', 'FC9', 'FC10'
    ]
  },
  {
    key: 'marksmenTier',
    type: 'LIST',
    title: 'Marksmen Troop Tier',
    required: true,
    preserve: true,
    choices: ['T10 (Apex)', 'T11 (Helios)']
  },
  {
    key: 'heroesLv5',
    type: 'CHECKBOX',
    title: 'Select all Heroes with 1st Expedition Skill (Right Side) at Lv. 5',
    required: true,
    preserve: true,
    choices: [
      'Jessie', 'Jasser', 'Seo-Yoon', 'Jeronimo',
      'Reina', 'Norah', 'Philly', 'Patrick',
      'Gatot', 'Renee', 'Hendrik'
    ]
  },
  {
    key: 'playedFDT',
    type: 'MULTIPLE_CHOICE',
    title: 'Have you played FDT before?',
    required: false,
    choices: ['Yes', 'No']
  },
  {
    key: 'battleRole',
    type: 'PARAGRAPH_TEXT',
    title: 'Are you interested in taking on a specific role as a Battle Report Reader, Kill & Gather Squad, General Support, Voice Chat to Text Chat Coordinator, etc.? Please share any relevant details/experience.',
    required: false
  },
  {
    key: 'anythingElse',
    type: 'PARAGRAPH_TEXT',
    title: 'Anything else?',
    required: false
  }
];

/** Return the original builder's localized wording, using its translation cache. */
function translateText(text, targetCode) {
  if (!text || targetCode === 'en') {
    return text;
  }

  const cache = CacheService.getScriptCache();
  // Short SHA-256 hex key; never place the full source text in CacheService key.
  const digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(text),
    Utilities.Charset.UTF_8
  );
  const hash = digest.map(function(byte) {
    return ('0' + ((byte + 256) % 256).toString(16)).slice(-2);
  }).join('');
  const cacheKey = 'TR_' + targetCode + '_' + hash;

  const cached = cache.get(cacheKey);
  if (cached !== null) {
    return cached;
  }

  let protectedText = String(text);
  const replacements = [];

  LOCKED_TERMS.forEach(function(term, index) {
    const token = 'ZZWOSTERM' + index + 'ZZ';
    if (protectedText.indexOf(term) !== -1) {
      protectedText = protectedText.split(term).join(token);
      replacements.push({ token: token, term: term });
    }
  });

  let translated = LanguageApp.translate(
    protectedText, 'en', targetCode
  );

  replacements.forEach(function(entry) {
    translated = translated.split(entry.token).join(entry.term);
  });

  cache.put(cacheKey, translated, 21600);
  return translated;
}

// Fixed translations for troop headings. Hero names and game terms stay unchanged.
const TROOP_FIELD_TITLES = {
  'zh-TW': {
    'Infantry FC Level': '步兵 FC 等級', 'Infantry Troop Tier': '步兵兵階',
    'Lancer FC Level': '槍兵 FC 等級', 'Lancer Troop Tier': '槍兵兵階',
    'Marksmen FC Level': '射手 FC 等級', 'Marksmen Troop Tier': '射手兵階'
  },
  ko: {
    'Infantry FC Level': '보병 FC 레벨', 'Infantry Troop Tier': '보병 병력 티어',
    'Lancer FC Level': '창병 FC 레벨', 'Lancer Troop Tier': '창병 병력 티어',
    'Marksmen FC Level': '사수 FC 레벨', 'Marksmen Troop Tier': '사수 병력 티어'
  },
  pl: {
    'Infantry FC Level': 'Poziom FC piechoty', 'Infantry Troop Tier': 'Poziom oddziałów piechoty',
    'Lancer FC Level': 'Poziom FC lansjerów', 'Lancer Troop Tier': 'Poziom oddziałów lansjerów',
    'Marksmen FC Level': 'Poziom FC strzelców', 'Marksmen Troop Tier': 'Poziom oddziałów strzelców'
  },
  tr: {
    'Infantry FC Level': 'Piyade FC Seviyesi', 'Infantry Troop Tier': 'Piyade Birlik Kademesi',
    'Lancer FC Level': 'Mızrakçı FC Seviyesi', 'Lancer Troop Tier': 'Mızrakçı Birlik Kademesi',
    'Marksmen FC Level': 'Nişancı FC Seviyesi', 'Marksmen Troop Tier': 'Nişancı Birlik Kademesi'
  },
  de: {
    'Infantry FC Level': 'FC-Stufe der Infanterie', 'Infantry Troop Tier': 'Truppenstufe der Infanterie',
    'Lancer FC Level': 'FC-Stufe der Lanzenreiter', 'Lancer Troop Tier': 'Truppenstufe der Lanzenreiter',
    'Marksmen FC Level': 'FC-Stufe der Schützen', 'Marksmen Troop Tier': 'Truppenstufe der Schützen'
  },
  it: {
    'Infantry FC Level': 'Livello FC della fanteria', 'Infantry Troop Tier': 'Fascia delle truppe di fanteria',
    'Lancer FC Level': 'Livello FC dei lancieri', 'Lancer Troop Tier': 'Fascia delle truppe dei lancieri',
    'Marksmen FC Level': 'Livello FC dei tiratori', 'Marksmen Troop Tier': 'Fascia delle truppe dei tiratori'
  },
  es: {
    'Infantry FC Level': 'Nivel FC de infantería', 'Infantry Troop Tier': 'Categoría de tropas de infantería',
    'Lancer FC Level': 'Nivel FC de lanceros', 'Lancer Troop Tier': 'Categoría de tropas de lanceros',
    'Marksmen FC Level': 'Nivel FC de tiradores', 'Marksmen Troop Tier': 'Categoría de tropas de tiradores'
  },
  fr: {
    'Infantry FC Level': 'Niveau FC de l’infanterie', 'Infantry Troop Tier': 'Palier des troupes d’infanterie',
    'Lancer FC Level': 'Niveau FC des lanciers', 'Lancer Troop Tier': 'Palier des troupes de lanciers',
    'Marksmen FC Level': 'Niveau FC des tireurs', 'Marksmen Troop Tier': 'Palier des troupes de tireurs'
  },
  ar: {
    'Infantry FC Level': 'مستوى FC للمشاة', 'Infantry Troop Tier': 'فئة قوات المشاة',
    'Lancer FC Level': 'مستوى FC للرماح', 'Lancer Troop Tier': 'فئة قوات الرماح',
    'Marksmen FC Level': 'مستوى FC للرماة', 'Marksmen Troop Tier': 'فئة قوات الرماة'
  }
};

/** Open the existing form named in the original script. */
function getActiveForm_() {
  return FormApp.openById(CFG.ACTIVE_FORM_ID);
}

/** Open the linked response spreadsheet after checking the saved project ID. */
function getActiveSpreadsheet_(form) {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty('ACTIVE_SPREADSHEET_ID') || props.getProperty('NEW_SPREADSHEET_ID');
  const linkedId = form.getDestinationId();
  if (!linkedId || form.getDestinationType() !== FormApp.DestinationType.SPREADSHEET) {
    throw new Error('The existing form must already be linked to its response spreadsheet.');
  }
  if (savedId && savedId !== linkedId) {
    throw new Error('The linked spreadsheet differs from the saved project ID. Verify the current destination before continuing.');
  }
  return SpreadsheetApp.openById(linkedId);
}

/** Return the existing choices for a choice question in their saved order. */
function getItemChoices_(item) {
  const type = String(item.getType());
  if (type === 'LIST') return item.asListItem().getChoices();
  if (type === 'MULTIPLE_CHOICE') return item.asMultipleChoiceItem().getChoices();
  if (type === 'CHECKBOX') return item.asCheckboxItem().getChoices();
  return [];
}

/**
 * Read the live form and return its language sections and item mappings.
 * Accept the original layout or breaks at the expected question boundaries.
 * Stop before writing if the routes, question identities or options disagree.
 */
function validateActiveFormLayout_(form, savedProperties, requireFourSections = false) {
  const items = form.getItems();
  const layoutTypes = ['SECTION_HEADER', 'IMAGE', 'VIDEO'];
  const selector = items.find(function(item) {
    return !layoutTypes.includes(String(item.getType()));
  });
  if (!selector || String(selector.getType()) !== 'MULTIPLE_CHOICE' || form.getShuffleQuestions()) {
    throw new Error('The form must start with the language selector and question shuffling must be off.');
  }
  if (savedProperties.LANGUAGE_ITEM_ID && savedProperties.LANGUAGE_ITEM_ID !== String(selector.getId())) {
    throw new Error('The live language selector ID differs from the saved selector ID.');
  }

  // The selector's links identify the first page of each language.
  const choices = selector.asMultipleChoiceItem().getChoices();
  const languagesByPage = new Map();
  LANGS.forEach(function(lang) {
    const choice = choices.find(function(entry) { return entry.getValue() === lang.label; });
    const page = choice && choice.getGotoPage();
    if (!page || languagesByPage.has(page.getId())) {
      throw new Error('Expected a unique language selector destination for ' + lang.label + '.');
    }
    languagesByPage.set(page.getId(), lang);
  });
  if (choices.length !== LANGS.length) throw new Error('Expected exactly ten language choices.');

  // Unlinked page breaks continue the preceding language at a section boundary.
  const sections = [];
  let current;
  items.forEach(function(item) {
    const type = String(item.getType());
    if (item.getId() === selector.getId() || layoutTypes.includes(type)) return;
    if (type === 'PAGE_BREAK') {
      const language = languagesByPage.get(item.getId());
      if (language) {
        current = { language: language, questions: [], pages: [] };
        sections.push(current);
      }
      const sectionIndex = current ? SECTION_STARTS.indexOf(current.questions.length) : -1;
      if (sectionIndex === -1 || current.pages[sectionIndex]) {
        throw new Error('Unexpected page break at form position ' + (item.getIndex() + 1) + ': ' + item.getTitle());
      }
      current.pages[sectionIndex] = item.asPageBreakItem();
      return;
    }
    if (!current) throw new Error('Unexpected question before the first language page: ' + item.getTitle());
    current.questions.push(item);
  });

  if (sections.length !== LANGS.length) throw new Error('Not all language destinations were found in the form.');
  const mappingProperties = { LANGUAGE_ITEM_ID: String(selector.getId()), MULTI_FORM_ID: form.getId() };
  sections.forEach(function(section) {
    const lang = section.language;
    if (section.questions.length !== SPECS.length) {
      throw new Error(lang.label + ' has ' + section.questions.length + ' questions; expected ' + SPECS.length + '.');
    }

    section.questions.forEach(function(item, index) {
      const spec = SPECS[index];
      const location = lang.label + ', question ' + (index + 1) + ' (' + spec.key + ')';
      if (String(item.getType()) !== spec.type) throw new Error('Question type mismatch: ' + location);

      const property = 'ITEMMAP_' + item.getId();
      const saved = savedProperties[property] && JSON.parse(savedProperties[property]);
      if (saved && (saved.key !== spec.key || saved.lang !== lang.code || saved.type !== spec.type)) {
        throw new Error('Question order or language differs from its saved item mapping: ' + location);
      }
      // Without a saved map, check the original builder's fixed or translated title.
      if (!saved || lang.code === 'en') {
        const expectedTitle = TROOP_FIELD_TITLES[lang.code]?.[spec.title] || translateText(spec.title, lang.code);
        if (item.getTitle() !== expectedTitle) throw new Error('Question title mismatch: ' + location);
      }

      const localChoices = getItemChoices_(item);
      const englishChoices = spec.choices || [];
      if (localChoices.length !== englishChoices.length ||
          new Set(localChoices.map(function(choice) { return choice.getValue(); })).size !== localChoices.length) {
        throw new Error('Choice count or unique labels mismatch: ' + location);
      }
      const choiceMap = Object.create(null);
      localChoices.forEach(function(choice, choiceIndex) {
        const value = choice.getValue();
        const english = englishChoices[choiceIndex];
        if (choice.getPageNavigationType()) throw new Error('An answer overrides section navigation: ' + location);
        if (lang.code === 'en' || spec.preserve) {
          if (value !== english) throw new Error('Choice or choice order mismatch: ' + location + ', choice ' + (choiceIndex + 1));
        } else if (saved) {
          if (!Object.prototype.hasOwnProperty.call(saved.choiceMap, value) || saved.choiceMap[value] !== english) {
            throw new Error('Choice differs from its saved English mapping: ' + location + ', choice ' + (choiceIndex + 1));
          }
        } else if (value !== translateText(english, lang.code)) {
          throw new Error('Translated choice mismatch: ' + location + ', choice ' + (choiceIndex + 1));
        }
        choiceMap[value] = english;
      });
      mappingProperties[property] = JSON.stringify({ key: spec.key, type: spec.type, lang: lang.code, choiceMap: choiceMap });
    });
  });

  if (requireFourSections) {
    sections.forEach(function(section, index) {
      SECTION_STARTS.forEach(function(start, sectionIndex) {
        const page = section.pages[sectionIndex];
        const expectedRoute = sectionIndex === 0 ? 'SUBMIT' : 'CONTINUE';
        if (!page || ((index !== 0 || sectionIndex !== 0) && String(page.getPageNavigationType()) !== expectedRoute)) {
          throw new Error('Section or navigation mismatch: ' + section.language.label + ', section ' + (sectionIndex + 1));
        }
      });
    });
  }
  return { sections: sections, mappingProperties: mappingProperties };
}

/** Validate the form and sheet, then log the existing and planned section counts. */
function validateActiveFormMigration() {
  const form = getActiveForm_();
  const spreadsheet = getActiveSpreadsheet_(form);
  ensureOutputSheet_(spreadsheet, false);
  const layout = validateActiveFormLayout_(form, PropertiesService.getScriptProperties().getProperties());
  console.log(JSON.stringify({
    formId: form.getId(),
    spreadsheetId: spreadsheet.getId(),
    languages: layout.sections.map(function(section) {
      return {
        language: section.language.label,
        currentSections: section.pages.filter(Boolean).length,
        questions: section.questions.length,
        plannedSectionSizes: SECTION_STARTS.map(function(start, index) {
          return (SECTION_STARTS[index + 1] || SPECS.length) - start;
        })
      };
    })
  }, null, 2));
}

/** Add or update section breaks in the existing form. Roll back if validation fails. */
function migrateActiveFormSections_(form, layout) {
  const navigation = FormApp.PageNavigationType;
  const newPages = [];
  const changedPages = [];
  const wasAccepting = form.isAcceptingResponses();
  const changes = [];
  layout.sections.forEach(function(section, index) {
    SECTION_STARTS.forEach(function(start, sectionIndex) {
      const page = section.pages[sectionIndex];
      const title = section.language.label + ' — ' + SECTION_TITLES[section.language.code][sectionIndex];
      // A break's navigation applies to the preceding page, not the page it starts.
      const route = sectionIndex > 0 ? navigation.CONTINUE : (index > 0 ? navigation.SUBMIT : null);
      if (!page || page.getTitle() !== title || (route && String(page.getPageNavigationType()) !== String(route))) {
        changes.push({ page: page, title: title, route: route, questionId: section.questions[start].getId() });
      }
    });
  });
  const savedProperties = layout.mappingProperties;
  if (changes.length === 0) return validateActiveFormLayout_(form, savedProperties, true);

  // Pause submissions while the separate Forms calls change the page routes.
  if (wasAccepting) form.setAcceptingResponses(false);
  try {
    changes.forEach(function(change) {
      let page = change.page;
      if (!page) {
        page = form.addPageBreakItem();
        newPages.push(page.getId());
        form.moveItem(page.getIndex(), form.getItemById(change.questionId).getIndex());
        page = form.getItemById(page.getId()).asPageBreakItem();
      } else {
        changedPages.push({
          page: page, title: page.getTitle(), route: page.getPageNavigationType(),
          destination: page.getGoToPage()
        });
      }
      page.setTitle(change.title);
      if (change.route) page.setGoToPage(change.route);
    });
    const updated = validateActiveFormLayout_(form, savedProperties, true);
    if (wasAccepting) form.setAcceptingResponses(true);
    return updated;
  } catch (error) {
    // Remove only breaks created in this run and restore the original routes and titles.
    try {
      newPages.reverse().forEach(function(id) { form.deleteItem(form.getItemById(id)); });
      changedPages.reverse().forEach(function(before) {
        before.page.setTitle(before.title);
        before.page.setGoToPage(before.destination || before.route || navigation.CONTINUE);
      });
      if (wasAccepting) form.setAcceptingResponses(true);
    } catch (rollbackError) {
      throw new Error('Section migration failed and rollback could not finish. Verify the form and response acceptance. ' +
        error.message + ' / ' + rollbackError.message);
    }
    throw error;
  }
}

const OUTPUT_HEADERS = [
  'Response ID', 'Timestamp', 'Language', 'In-game Name', 'Game ID', 'Alliance',
  'Availability_EN', 'Resources_EN', 'Gems_EN', 'Discord Voice Chat_EN', 'Auto-Help_EN',
  'Total Labyrinth Score', 'Infantry FC Level_EN', 'Infantry Troop Tier_EN',
  'Lancer FC Level_EN', 'Lancer Troop Tier_EN', 'Marksmen FC Level_EN',
  'Marksmen Troop Tier_EN', 'Heroes Lv5_EN', 'Played FDT_EN',
  'Battle Role_Original', 'Battle Role_EN', 'Anything Else_Original', 'Anything Else_EN',
  'Registration Status'
];

/** Check existing headers, and add the status header when writes are enabled. */
function ensureOutputSheet_(spreadsheet, writeHeaders = true) {
  let sheet = spreadsheet.getSheetByName(CFG.OUTPUT_SHEET);
  const statusColumn = OUTPUT_HEADERS.length;
  const statusHeader = OUTPUT_HEADERS[statusColumn - 1];
  if (sheet && sheet.getLastRow() > 0) {
    const actual = sheet.getRange(1, 1, 1, statusColumn - 1).getDisplayValues()[0];
    if (actual.some(function(header, index) { return header !== OUTPUT_HEADERS[index]; })) {
      throw new Error('The existing Responses_EN headers differ from the original script.');
    }
    if (sheet.getMaxColumns() >= statusColumn) {
      const header = sheet.getRange(1, statusColumn).getDisplayValue();
      if (header === statusHeader) return sheet;
      if (!sheet.getRange(1, statusColumn, sheet.getLastRow(), 1).isBlank()) {
        throw new Error('Responses_EN column Y already contains data. Verify it before adding Registration Status.');
      }
    }
  }
  if (!writeHeaders) return sheet;
  if (!sheet) sheet = spreadsheet.insertSheet(CFG.OUTPUT_SHEET);
  if (sheet.getMaxColumns() < statusColumn) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), statusColumn - sheet.getMaxColumns());
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, statusColumn).setValues([OUTPUT_HEADERS]).setFontWeight('bold').setWrap(true);
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, statusColumn);
  } else {
    sheet.getRange(1, statusColumn).setValue(statusHeader).setFontWeight('bold').setWrap(true);
  }
  return sheet;
}

/** Keep the form-submit trigger already installed by this account, or add it. */
function installActiveFormTrigger_(form) {
  const installed = ScriptApp.getProjectTriggers().some(function(trigger) {
    return trigger.getHandlerFunction() === 'handleTalSubmit' &&
      trigger.getTriggerSourceId() === form.getId() &&
      trigger.getEventType() === ScriptApp.EventType.ON_FORM_SUBMIT;
  });
  if (!installed) ScriptApp.newTrigger('handleTalSubmit').forForm(form).onFormSubmit().create();
}

/** Migrate the form in place, backfill normalized responses, and refresh dashboards. */
function setupActiveFormAndDashboard() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const form = getActiveForm_();
    const props = PropertiesService.getScriptProperties();
    const spreadsheet = getActiveSpreadsheet_(form);
    ensureOutputSheet_(spreadsheet, false);

    const layout = validateActiveFormLayout_(form, props.getProperties());
    const updated = migrateActiveFormSections_(form, layout);
    props.setProperties(updated.mappingProperties);
    installActiveFormTrigger_(form);
    const gameIdIndex = SPECS.findIndex(function(spec) { return spec.key === 'gameId'; });
    const gameIdQuestions = Object.fromEntries(updated.sections.map(function(section) {
      return [section.language.code, section.questions[gameIdIndex]];
    }));
    const savedResponses = saveTalResponses_(spreadsheet, form.getResponses(), updated.mappingProperties, gameIdQuestions);
    refreshTalDashboards_(spreadsheet);
    SpreadsheetApp.flush();

    console.log(JSON.stringify({
      status: 'SETUP_COMPLETE',
      formId: form.getId(),
      responderUrl: form.getPublishedUrl(),
      spreadsheetId: spreadsheet.getId(),
      languages: updated.sections.length,
      sectionsPerLanguage: SECTION_STARTS.length,
      questionsPerLanguage: SPECS.length,
      mappingsValidated: updated.sections.length * SPECS.length,
      importedExistingResponses: savedResponses.imported,
      restoredExistingGameIds: savedResponses.restoredGameIds,
      outputSheet: CFG.OUTPUT_SHEET,
      trigger: 'handleTalSubmit'
    }, null, 2));
  } finally {
    lock.releaseLock();
  }
}

/** Normalize mapped choices and retain names, IDs and scores as entered. */
function normalizeAnswer(value, map, sourceCode) {
  if (value === null || value === undefined) return '';
  const key = map.key;
  if (key === 'playerName' || key === 'gameId' || key === 'labyrinthScore') {
    return Array.isArray(value) ? value.join(', ') : String(value);
  }
  function normalizeOne(entry) {
    const original = String(entry);
    if (map.choiceMap && Object.prototype.hasOwnProperty.call(map.choiceMap, original)) return map.choiceMap[original];
    if (!sourceCode || sourceCode === 'en') return original;
    return translateFreeText(original, sourceCode);
  }
  return Array.isArray(value) ? value.map(normalizeOne).join(', ') : normalizeOne(value);
}

/** Translate a free-text response to English, retaining the original on failure. */
function translateFreeText(text, sourceCode) {
  if (text === null || text === undefined || text === '') return '';
  const original = String(text);
  if (!sourceCode || sourceCode === 'en') return original;

  let protectedText = original;
  const replacements = [];
  LOCKED_TERMS.forEach(function(term, index) {
    const token = 'ZZWOSTERM' + index + 'ZZ';
    if (protectedText.indexOf(term) !== -1) {
      protectedText = protectedText.split(term).join(token);
      replacements.push({ token: token, term: term });
    }
  });

  try {
    let translated = LanguageApp.translate(protectedText, sourceCode, 'en');
    replacements.forEach(function(entry) {
      translated = translated.split(entry.token).join(entry.term);
    });
    return translated;
  } catch (error) {
    console.error('Translation failed (' + sourceCode + '): ' + error.message);
    return original;
  }
}

/** Return the language chosen in a submitted response, or stop if it is unknown. */
function getResponseLanguage_(formResponse, itemResponses, selectorId) {
  const selection = itemResponses.find(function(answer) {
    return String(answer.getItem().getId()) === selectorId;
  });
  const lang = selection && LANGS.find(function(entry) { return entry.label === selection.getResponse(); });
  if (!lang) throw new Error('Could not identify the language for response ' + formResponse.getId() + '.');
  return lang.code;
}

/** Build an English output row from the response's selected language branch. */
function buildTalResponseRow_(formResponse, itemResponses, language, mappingProperties) {
  const answers = {};

  itemResponses.forEach(function(answer) {
    const rawMap = mappingProperties['ITEMMAP_' + answer.getItem().getId()];
    if (!rawMap) return;
    const map = JSON.parse(rawMap);
    // Forms can include empty answers from other language branches.
    if (map.lang !== language) return;
    const value = answer.getResponse();
    if (map.key === 'battleRole' || map.key === 'anythingElse') {
      answers[map.key] = value == null ? '' : String(value);
    } else {
      answers[map.key] = normalizeAnswer(value, map, language);
    }
  });

  const originalRole = answers.battleRole || '';
  const originalElse = answers.anythingElse || '';
  return [
    formResponse.getId() || '', formResponse.getTimestamp(), language,
    answers.playerName || '', answers.gameId || '', answers.alliance || '',
    answers.availability || '', answers.resources || '', answers.gems || '',
    answers.discord || '', answers.autoHelp || '', answers.labyrinthScore || '',
    answers.infantryFC || '', answers.infantryTier || '', answers.lancerFC || '',
    answers.lancerTier || '', answers.marksmenFC || '', answers.marksmenTier || '',
    answers.heroesLv5 || '', answers.playedFDT || '', originalRole,
    translateFreeText(originalRole, language), originalElse,
    translateFreeText(originalElse, language)
  ];
}

/** Keep a response's leading equals sign or apostrophe as literal text in Sheets. */
function asSheetValue_(value) {
  return typeof value === 'string' && /^[=']/.test(value) ? "'" + value : value;
}

/**
 * Append unseen response IDs, then classify saved Game IDs by submission time.
 * During setup, recover missing or converted Game IDs from the original responses.
 * The caller holds the script lock so both submit and backfill use the same rows.
 */
function saveTalResponses_(spreadsheet, responses, mappingProperties, gameIdQuestions) {
  const sheet = ensureOutputSheet_(spreadsheet);
  const existingCount = sheet.getLastRow() - 1;
  const registrations = existingCount ? sheet.getRange(2, 1, existingCount, 5).getValues() : [];
  const responseRows = new Map(registrations.map(function(row, index) { return [String(row[0]), index]; }));
  const newRows = [];
  const restoredGameIds = [];

  // Previously saved response IDs can need a Game ID repair, but never a second row.
  responses.forEach(function(response) {
    const responseId = response.getId();
    if (!responseId) throw new Error('A submitted Forms response is missing its Response ID.');
    const savedIndex = responseRows.get(responseId);
    if (savedIndex !== undefined) {
      if (!gameIdQuestions || savedIndex >= existingCount) return;
      const savedRow = registrations[savedIndex];
      if (savedRow[4] !== '' && typeof savedRow[4] !== 'number') return;

      const language = getResponseLanguage_(response, response.getItemResponses(), mappingProperties.LANGUAGE_ITEM_ID);
      const answer = response.getResponseForItem(gameIdQuestions[language]);
      const originalGameId = String(answer?.getResponse() ?? '');
      if (!originalGameId.trim() || originalGameId === String(savedRow[4])) return;
      const cell = sheet.getRange(savedIndex + 2, 5);
      if (cell.getFormula()) return;

      savedRow[4] = originalGameId;
      restoredGameIds.push({ cell: cell, value: originalGameId });
      return;
    }
    const itemResponses = response.getItemResponses();
    const language = getResponseLanguage_(response, itemResponses, mappingProperties.LANGUAGE_ITEM_ID);
    const row = buildTalResponseRow_(response, itemResponses, language, mappingProperties);
    newRows.push(row);
    responseRows.set(responseId, registrations.length);
    registrations.push(row);
  });

  // Trigger order can differ from submission order. For equal times, keep the first row.
  const firstByGameId = new Map();
  const gameIds = registrations.map(function(row, index) {
    const gameId = String(row[4]).trim();
    if (row[0] && gameId) {
      const time = row[1] instanceof Date ? row[1].getTime() : Date.parse(row[1]);
      const submittedAt = Number.isFinite(time) ? time : Infinity;
      const first = firstByGameId.get(gameId);
      if (!first || submittedAt < first.submittedAt) {
        firstByGameId.set(gameId, { index: index, submittedAt: submittedAt });
      }
    }
    return gameId;
  });
  const statuses = registrations.map(function(row, index) {
    if (!row[0]) return [''];
    if (!gameIds[index]) return ['MISSING_GAME_ID'];
    return [firstByGameId.get(gameIds[index]).index === index ? 'VALID' : 'DUPLICATE'];
  });

  restoredGameIds.forEach(function(entry) {
    entry.cell.setNumberFormat('@').setValue(asSheetValue_(entry.value));
  });
  if (newRows.length) {
    const firstNewRow = existingCount + 2;
    const lastNewRow = firstNewRow + newRows.length - 1;
    if (lastNewRow > sheet.getMaxRows()) {
      sheet.insertRowsAfter(sheet.getMaxRows(), lastNewRow - sheet.getMaxRows());
    }
    // Keep leading zeros in Game IDs and enter formula-like responses as text.
    sheet.getRange(firstNewRow, 5, newRows.length, 1).setNumberFormat('@');
    const values = newRows.map(function(row) {
      return row.map(asSheetValue_);
    });
    sheet.getRange(firstNewRow, 1, values.length, OUTPUT_HEADERS.length - 1).setValues(values);
  }
  if (statuses.length) {
    sheet.getRange(2, OUTPUT_HEADERS.length, statuses.length, 1).setValues(statuses);
  }
  // Leave space for the roster formula after saving the new registration statuses.
  const roster = spreadsheet.getSheetByName(ROSTER_SHEET);
  if (roster) ensureTalRosterRows_(roster, registrations.length);
  return { imported: newRows.length, restoredGameIds: restoredGameIds.length };
}

/** Installable form-submit trigger. Do not run manually. */
function handleTalSubmit(event) {
  if (!event || !event.response) throw new Error('Run this function through the form-submit trigger, not manually.');
  if (event.source.getId() !== CFG.ACTIVE_FORM_ID) throw new Error('This trigger is linked to a different form.');
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const spreadsheet = getActiveSpreadsheet_(event.source);
    saveTalResponses_(spreadsheet, [event.response], PropertiesService.getScriptProperties().getProperties());
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

/** Refresh the existing workbook's dashboard and roster after the original setup. */
function refreshActiveDashboard() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const spreadsheet = getActiveSpreadsheet_(getActiveForm_());
    const output = ensureOutputSheet_(spreadsheet, false);
    if (!output || output.getMaxColumns() < OUTPUT_HEADERS.length ||
        output.getRange(1, OUTPUT_HEADERS.length).getDisplayValue() !== OUTPUT_HEADERS[OUTPUT_HEADERS.length - 1]) {
      throw new Error('Run setupActiveFormAndDashboard first to prepare Responses_EN and Registration Status.');
    }

    refreshTalDashboards_(spreadsheet);
    SpreadsheetApp.flush();
    console.log('DASHBOARD_READY — Summary Dashboard and Player Roster updated.');
  } finally {
    lock.releaseLock();
  }
}

/**
 * Build the battle dashboard and its supporting views in the linked spreadsheet.
 * Responses_EN supplies all metrics; Sheets recalculates when submissions arrive.
 */
function refreshTalDashboards_(spreadsheet) {
  const output = spreadsheet.getSheetByName(CFG.OUTPUT_SHEET);
  const summary = spreadsheet.getSheetByName('Summary Dashboard') || spreadsheet.insertSheet('Summary Dashboard');
  const alliance = spreadsheet.getSheetByName('Alliance Summary') || spreadsheet.insertSheet('Alliance Summary');
  const troop = spreadsheet.getSheetByName('Troop Readiness') || spreadsheet.insertSheet('Troop Readiness');
  const roster = spreadsheet.getSheetByName(ROSTER_SHEET) || spreadsheet.insertSheet(ROSTER_SHEET);
  const source = "'" + CFG.OUTPUT_SHEET + "'!";
  const status = source + 'Y2:Y';
  const valid = status + ',"VALID"';
  const availability = SPECS.find(function(spec) { return spec.key === 'availability'; }).choices;
  const fullBattle = source + 'G2:G,"' + availability[0] + '"';
  const partialBattle = source + 'G2:G,"' + availability[1] + '"';
  const canTalk = source + 'J2:J,"Yes, listen & talk"';
  const allianceNames = SPECS.find(function(spec) { return spec.key === 'alliance'; }).choices;
  const navy = '#102440';
  const ice = '#EAF3FB';
  const amber = '#FFF1D2';
  const total = 'COUNTIF(' + valid + ')';
  const full = 'COUNTIFS(' + valid + ',' + fullBattle + ')';
  const partial = 'COUNTIFS(' + valid + ',' + partialBattle + ')';

  // Older summary tabs may have had their unused rows or columns removed.
  [[summary, 35, 12], [alliance, allianceNames.length + 2, 5], [troop, 4, 5], [roster, ROSTER_HEADER_ROW, 14]]
    .forEach(function(size) {
      const sheet = size[0];
      const rows = sheet.getMaxRows();
      const columns = sheet.getMaxColumns();
      if (rows < size[1]) sheet.insertRowsAfter(rows, size[1] - rows);
      if (columns < size[2]) sheet.insertColumnsAfter(columns, size[2] - columns);
    });
  setupTalRoster_(roster, summary, Math.max(0, output.getLastRow() - 1), source, availability[0], allianceNames);

  // Keep the existing alliance totals and add the three series used by the chart.
  const allianceRows = allianceNames.map(function(name, index) {
    const row = index + 2;
    const allianceCriterion = ',' + source + 'F2:F,A' + row;
    return [
      name, '=COUNTIFS(' + valid + allianceCriterion + ')',
      '=COUNTIFS(' + valid + allianceCriterion + ',' + fullBattle + ')',
      '=COUNTIFS(' + valid + allianceCriterion + ',' + partialBattle + ')',
      '=B' + row + '-C' + row + '-D' + row
    ];
  });
  const lastNamedAlliance = allianceRows.length + 1;
  const unassignedAlliance = lastNamedAlliance + 1;
  // Blank and unmatched alliances still count toward the event totals.
  allianceRows.push([
    'Unassigned', '=' + total + '-SUM(B2:B' + lastNamedAlliance + ')',
    '=' + full + '-SUM(C2:C' + lastNamedAlliance + ')',
    '=' + partial + '-SUM(D2:D' + lastNamedAlliance + ')',
    '=B' + unassignedAlliance + '-C' + unassignedAlliance + '-D' + unassignedAlliance
  ]);
  alliance.getRange('A1:E1').setValues([['Alliance', 'Registered Players', 'Full battle', 'Partial', 'Pending']])
    .setFontWeight('bold').setBackground(navy).setFontColor('#FFFFFF');
  alliance.getRange(2, 1, allianceRows.length, 5).setValues(allianceRows);
  alliance.setFrozenRows(1);
  alliance.autoResizeColumns(1, 5);

  // Read each existing FC and tier column and count both total and full-battle players.
  troop.getRange('A1:E1').setValues([['Troop Type', 'FC10 Players', 'T11 (Helios) Players', 'FC10 Full Battle', 'T11 Full Battle']])
    .setFontWeight('bold').setBackground(navy).setFontColor('#FFFFFF');
  const troopRows = [
    ['Infantry', 'M', 'N'], ['Lancer', 'O', 'P'], ['Marksmen', 'Q', 'R']
  ];
  troop.getRange(2, 1, troopRows.length, 5).setValues(troopRows.map(function(row) {
    const fc10 = source + row[1] + '2:' + row[1] + ',"FC10"';
    const t11 = source + row[2] + '2:' + row[2] + ',"T11 (Helios)"';
    return [row[0], '=COUNTIFS(' + valid + ',' + fc10 + ')', '=COUNTIFS(' + valid + ',' + t11 + ')',
      '=COUNTIFS(' + valid + ',' + fullBattle + ',' + fc10 + ')',
      '=COUNTIFS(' + valid + ',' + fullBattle + ',' + t11 + ')'];
  }));
  troop.setFrozenRows(1);
  troop.autoResizeColumns(1, 5);

  // Remove the old two-column summary once, then build the battle overview.
  if (summary.getRange('A3').getValue() === 'Metric' && summary.getRange('B3').getValue() === 'Players') {
    summary.getRange('A1:B1').breakApart();
    summary.getRange('A1:B15').clearContent();
  }
  summary.setFrozenRows(3);
  summary.setHiddenGridlines(true);
  summary.setColumnWidth(1, 102);
  summary.setColumnWidths(2, 11, 80);
  summary.setRowHeights(1, 2, 26);
  summary.setRowHeight(3, 32);
  summary.setRowHeight(5, 28);
  summary.setRowHeights(6, 2, 24);
  summary.setRowHeights(9, 15, 20);
  summary.setRowHeight(26, 38);
  summary.getRange('A1:L35').setFontFamily('Arial').setFontColor(navy).setVerticalAlignment('middle');
  summary.getRange('A1:L2').merge().setValue('2954 Frostdragon Tyrant Teams')
    .setBackground(navy).setFontColor('#FFFFFF').setFontSize(20).setFontWeight('bold');
  [
    ['A3:C3', roster], ['D3:F3', alliance], ['G3:I3', troop], ['J3:L3', output]
  ].forEach(function(link) {
    summary.getRange(link[0]).merge().setHorizontalAlignment('center').setBackground(ice).getCell(1, 1)
      .setRichTextValue(SpreadsheetApp.newRichTextValue().setText(link[1].getName())
        .setLinkUrl(spreadsheet.getUrl() + '#gid=' + link[1].getSheetId()).build());
  });

  // The cards summarize unique eligible players; pending includes missing availability.
  const cards = [
    ['A5:C5', 'A6:C7', 'Valid registrations', '=' + total, ice],
    ['D5:F5', 'D6:F7', 'Full battle', '=' + full, ice],
    ['G5:I5', 'G6:I7', 'Full battle · listen & talk', '=COUNTIFS(' + valid + ',' + fullBattle + ',' + canTalk + ')', ice],
    ['J5:L5', 'J6:L7', 'Availability pending', '=' + total + '-' + full + '-' + partial, amber]
  ];
  cards.forEach(function(card) {
    summary.getRange(card[0]).merge().setValue(card[2]).setHorizontalAlignment('center').setFontWeight('bold').setBackground(card[4]);
    summary.getRange(card[1]).merge().setNumberFormat('0').setHorizontalAlignment('center')
      .setFontSize(25).setFontWeight('bold').setBackground(card[4]).getCell(1, 1).setFormula(card[3]);
  });
  ['C5:C7', 'F5:F7', 'I5:I7'].forEach(function(divider) {
    summary.getRange(divider).setBorder(null, null, null, true, null, null, '#FFFFFF', SpreadsheetApp.BorderStyle.SOLID_THICK);
  });

  // Update the managed chart in place so repeated runs keep a single copy.
  const chartTitle = 'Availability by alliance';
  const chart = summary.getCharts().find(function(existing) { return existing.getOptions().get('title') === chartTitle; });
  const builder = chart ? chart.modify().clearRanges() : summary.newChart();
  const availabilityChart = builder.asBarChart().setStacked()
    .addRange(alliance.getRange('A1:A' + unassignedAlliance)).addRange(alliance.getRange('C1:E' + unassignedAlliance))
    .setMergeStrategy(Charts.ChartMergeStrategy.MERGE_COLUMNS).setNumHeaders(1)
    .setTitle(chartTitle).setPosition(9, 1, 0, 0)
    .setOption('width', 982).setOption('height', 300).setOption('fontName', 'Arial')
    .setOption('colors', ['#235B94', '#72A9D2', '#D8A548'])
    .setOption('legend', { position: 'bottom', textStyle: { color: navy } })
    .setOption('chartArea', { left: 102, top: 42, width: '86%', height: '64%' })
    .setOption('hAxis', { minValue: 0, format: '0', title: 'Valid players' })
    .build();
  if (chart) {
    summary.updateChart(availabilityChart);
  } else {
    summary.insertChart(availabilityChart);
  }

  // Link the troop table and keep submission exceptions apart from player counts.
  [
    ['A25:E25', 'Troop readiness'], ['G25:L25', 'Registration checks'], ['G30:L30', 'Battle support']
  ].forEach(function(heading) {
    summary.getRange(heading[0]).merge().setValue(heading[1])
      .setBackground(navy).setFontColor('#FFFFFF').setFontWeight('bold');
  });
  summary.getRange('A26:E26').setValues([['Troop', 'FC10', 'T11', 'FC10 full battle', 'T11 full battle']])
    .setBackground(ice).setFontWeight('bold').setWrap(true);
  summary.getRange('A27').setFormula("=ARRAYFORMULA('Troop Readiness'!A2:E4)");
  summary.getRange('B27:E29').setNumberFormat('0').setHorizontalAlignment('center');
  [
    [26, 'Duplicate submissions', '=COUNTIF(' + status + ',"DUPLICATE")'],
    [27, 'Missing Game ID', '=COUNTIF(' + status + ',"MISSING_GAME_ID")'],
    [31, 'Discord · listen & talk', '=COUNTIFS(' + valid + ',' + canTalk + ')'],
    [32, 'Discord · listen only', '=COUNTIFS(' + valid + ',' + source + 'J2:J,"Yes, listen only")'],
    [33, 'Auto-Help', '=COUNTIFS(' + valid + ',' + source + 'K2:K,"Yes")'],
    [34, 'FDT experience', '=COUNTIFS(' + valid + ',' + source + 'T2:T,"Yes")']
  ].forEach(function(metric) {
    summary.getRange('G' + metric[0] + ':J' + metric[0]).merge().setValue(metric[1]);
    summary.getRange('K' + metric[0] + ':L' + metric[0]).merge().setNumberFormat('0')
      .setHorizontalAlignment('center').setFontWeight('bold').setBackground(metric[0] < 30 ? amber : ice)
      .getCell(1, 1).setFormula(metric[2]);
  });

  // Put the overview and the working roster before the supporting sheets.
  if (summary.getIndex() !== 1) {
    spreadsheet.setActiveSheet(summary);
    spreadsheet.moveActiveSheet(1);
  }
  if (roster.getIndex() !== 2) {
    spreadsheet.setActiveSheet(roster);
    spreadsheet.moveActiveSheet(2);
  }
  spreadsheet.setActiveSheet(summary);
}

/** Reserve enough rows for the roster to show all registrations if needed. */
function ensureTalRosterRows_(roster, registrationCount) {
  const requiredRows = ROSTER_HEADER_ROW + Math.max(1, registrationCount);
  const currentRows = roster.getMaxRows();
  if (requiredRows > currentRows) roster.insertRowsAfter(currentRows, requiredRows - currentRows);
}

/**
 * Build the live roster from Responses_EN and retain the current dropdown choices.
 * Only rows marked VALID appear; changing the filters does not change responses.
 */
function setupTalRoster_(roster, summary, registrationCount, source, fullBattleChoice, allianceNames) {
  const columns = [
    ['Player', 4, 172], ['Alliance', 6, 142], ['Availability', 7, 235], ['Discord', 10, 165],
    ['Infantry FC', 13, 86], ['Infantry Tier', 14, 110], ['Lancer FC', 15, 86], ['Lancer Tier', 16, 110],
    ['Marksmen FC', 17, 90], ['Marksmen Tier', 18, 112], ['Lv. 5 Heroes', 19, 224],
    ['Battle Support', 22, 294], ['Game ID', 5, 142], ['Language', 3, 92]
  ];
  const headers = columns.map(function(column) { return column[0]; });
  const columnNumbers = columns.map(function(column) { return column[1]; }).join(',');
  const header = roster.getRange(ROSTER_HEADER_ROW, 1, 1, columns.length);
  // Avoid taking over a user-created tab with the same name.
  const savedHeaders = header.getDisplayValues()[0];
  if (roster.getLastRow() > 0 && savedHeaders.some(function(value, index) { return value !== headers[index]; })) {
    throw new Error('Player Roster already has a different layout. Rename that tab before installing the roster.');
  }
  ensureTalRosterRows_(roster, registrationCount);
  roster.setHiddenGridlines(true);
  roster.setFrozenRows(ROSTER_HEADER_ROW);
  roster.setFrozenColumns(2);
  roster.setRowHeight(1, 35);
  roster.setRowHeight(3, 32);
  roster.setRowHeight(ROSTER_HEADER_ROW, 32);
  columns.forEach(function(column, index) { roster.setColumnWidth(index + 1, column[2]); });
  roster.getRange('A1:N1').setBackground('#102440').setFontColor('#FFFFFF');
  roster.getRange('A1:B1').merge().setValue(ROSTER_SHEET).setFontWeight('bold').setFontSize(18);
  roster.getRange('A2').setRichTextValue(SpreadsheetApp.newRichTextValue().setText('Summary Dashboard')
    .setLinkUrl(roster.getParent().getUrl() + '#gid=' + summary.getSheetId()).build());
  header.setValues([headers]).setBackground('#102440').setFontColor('#FFFFFF').setFontWeight('bold').setWrap(true)
    .setVerticalAlignment('middle');

  // Keep a valid filter selection when refreshing the dashboard.
  const allAlliances = 'All alliances';
  const unassigned = 'Unassigned';
  const allValid = 'All valid players';
  const fullVoice = 'Full battle + voice';
  const anyT11 = 'T11 (any troop)';
  roster.getRange('A3').setValue('Alliance').setFontWeight('bold');
  roster.getRange('C3').setValue('View').setFontWeight('bold');
  [
    ['B3', [allAlliances].concat(allianceNames, unassigned)],
    ['D3', [allValid, fullVoice, anyT11]]
  ].forEach(function(filter) {
    const cell = roster.getRange(filter[0]);
    if (!filter[1].includes(cell.getValue())) cell.setValue(filter[1][0]);
    cell.setBackground('#EAF3FB').setDataValidation(SpreadsheetApp.newDataValidation()
      .requireValueInList(filter[1]).setAllowInvalid(false).build());
  });

  // Match the alliance chart's Unassigned group and apply any selected battle filter.
  const allianceColumn = source + 'F2:F';
  const namedAlliances = "'Alliance Summary'!$A$2:$A$" + (allianceNames.length + 1);
  const unassignedMatch = 'COUNTIF(' + namedAlliances + ',' + allianceColumn + ')=0';
  const rosterRows = 'CHOOSECOLS(' + source + 'A2:Y,' + columnNumbers + ')';
  const allianceMatch = '(($B$3="")+($B$3="' + allAlliances + '")+IF($B$3="' + unassigned + '",' + unassignedMatch +
    ',' + allianceColumn + '=$B$3))>0';
  const voiceMatch = '(' + source + 'G2:G="' + fullBattleChoice + '")*(' + source + 'J2:J="Yes, listen & talk")';
  const t11Match = '((' + source + 'N2:N="T11 (Helios)")+(' + source + 'P2:P="T11 (Helios)")+' +
    '(' + source + 'R2:R="T11 (Helios)"))>0';
  const viewMatch = '(($D$3="")+($D$3="' + allValid + '")+(($D$3="' + fullVoice + '")*' + voiceMatch + ')+' +
    '(($D$3="' + anyT11 + '")*(' + t11Match + ')))>0';
  roster.getRange(ROSTER_HEADER_ROW + 1, 1).setFormula('=IFNA(FILTER(' + rosterRows + ',' + source +
    'Y2:Y="VALID",ARRAYFORMULA(' + allianceMatch + '),ARRAYFORMULA(' + viewMatch + ')),"")');
  // A separate count leaves the roster grid empty when no players match.
  roster.getRange('E3:I3').merge().setFontColor('#365371').getCell(1, 1)
    .setFormula('=COUNTA(M' + (ROSTER_HEADER_ROW + 1) + ':M)&" players shown"');
  roster.getRange('M' + (ROSTER_HEADER_ROW + 1) + ':M').setNumberFormat('@');
  const body = roster.getRange('A' + (ROSTER_HEADER_ROW + 1) + ':N');
  body.setVerticalAlignment('middle').setWrap(true);
  if (body.getBandings().length === 0) {
    body.applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, false, false)
      .setFirstRowColor('#FFFFFF').setSecondRowColor('#F2F7FB');
  }
}

/** Read-only status report. */
function stageStatus() {
  const props = PropertiesService.getScriptProperties();
  const form = getActiveForm_();
  const spreadsheetId = form.getDestinationId() || '';
  const spreadsheet = spreadsheetId ? SpreadsheetApp.openById(spreadsheetId) : null;
  const output = spreadsheet && spreadsheet.getSheetByName(CFG.OUTPUT_SHEET);
  const triggers = ScriptApp.getProjectTriggers().map(function(trigger) {
    return { handler: trigger.getHandlerFunction(), sourceId: trigger.getTriggerSourceId(), eventType: String(trigger.getEventType()) };
  });
  console.log(JSON.stringify({
    activeFormId: form.getId(),
    formTitle: form.getTitle(),
    responderUrl: form.getPublishedUrl(),
    itemCount: form.getItems().length,
    languageSelectorId: props.getProperty('LANGUAGE_ITEM_ID'),
    spreadsheetId: spreadsheetId,
    spreadsheetUrl: spreadsheet ? spreadsheet.getUrl() : '',
    outputRows: output ? Math.max(0, output.getLastRow() - 1) : 0,
    triggers: triggers
  }, null, 2));
}

/** Read-only form structure inspection for the active form only. */
function inspectActiveFormStructure() {
  const form = getActiveForm_();
  const report = form.getItems().map(function(item, index) {
    return { position: index + 1, id: String(item.getId()), type: String(item.getType()), title: item.getTitle() };
  });
  console.log(JSON.stringify({ formId: form.getId(), title: form.getTitle(), itemCount: report.length, items: report }, null, 2));
}

/** Test translation access without changing form or response data. */
function testTranslationService() {
  console.log('Traditional Chinese: ' + LanguageApp.translate('What is your game ID?', 'en', 'zh-TW'));
  console.log('Korean: ' + LanguageApp.translate('What is your game ID?', 'en', 'ko'));
  console.log('Arabic: ' + LanguageApp.translate('What is your game ID?', 'en', 'ar'));
}
