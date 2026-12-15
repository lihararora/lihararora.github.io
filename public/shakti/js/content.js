// Content for /shakti. Every story names its source; research notes with verse numbers are in research/*.md.
// Plain English, no em or en dashes, nothing credited to a text that it does not say.

const MP = (doc) => `https://www.wisdomlib.org/hinduism/book/the-markandeya-purana/d/doc${doc}.html`; // Pargiter's translation
const DB = (doc) => `https://www.wisdomlib.org/hinduism/book/devi-bhagavata-purana/d/doc${doc}.html`; // Vijnanananda
const LU = (doc) => `https://www.wisdomlib.org/hinduism/book/lalitopakhyana-lalita-mahatmya/d/doc${doc}.html`; // Tagare
const SP = (doc) => `https://www.wisdomlib.org/hinduism/book/shiva-purana-english/d/doc${doc}.html`; // Shastri

// The sources, seven of them, used for the "Her Texts" view.
export const TEXTS = [
  { key: 'dm', name: 'Devi Mahatmya', short: 'Devi Mahatmya', color: '#ff8a5c', about: 'Thirteen chapters of the Markandeya Purana, the core text of the Goddess: three battles and the hymns between them.' },
  { key: 'db', name: 'Devi Bhagavata Purana', short: 'Devi Bhagavata', color: '#f08fb0', about: 'Twelve books in which the Goddess is the supreme reality, from whom Brahma, Vishnu and Shiva arise.' },
  { key: 'lu', name: 'Lalitopakhyana (Brahmanda Purana)', short: 'Lalitopakhyana', color: '#ffd38a', about: 'The story of Lalita Tripurasundari and her war against Bhanda.' },
  { key: 'pt', name: 'The pitha lists', short: 'Pitha lists', color: '#5fd0bd', about: 'The Shakta texts that name where the parts of Sati\'s body fell.' },
  { key: 'mv', name: 'The Mahavidya texts', short: 'Mahavidya texts', color: '#c9a6ff', about: 'Later Puranas and tantras that tell of the ten Wisdom Goddesses.' },
  { key: 'sp', name: 'Shiva Purana', short: 'Shiva Purana', color: '#7fb7ff', about: 'Where the Goddess steps out of Shiva\'s own body as Ardhanarishvara.' },
  { key: 'sl', name: 'Soundarya Lahari', short: 'Soundarya Lahari', color: '#e8ecf2', about: 'A hundred verses to the Goddess, traditionally credited to Adi Shankara.' },
];

export const STORIES = [
  // ---------------------------------------------------------------- 1. Enchanter of the three worlds
  { id: 'peethas', ring: 1, text: 'pt', title: 'Where Her Body Fell', deva: 'शक्तिपीठ', ref: 'Devi Bhagavata 7.30 and the pitha lists', url: DB(57287), peethas: true,
    tale: ['When Daksha insulted Shiva, Sati left the body her father had given her, burning it in the fire of yoga. Shiva wandered the worlds carrying her body, mad with grief. To end it, Vishnu cut the body apart with his arrows.', 'Wherever a piece fell, a seat of the Goddess arose. No two lists agree. The oldest name only four great seats, with Kamarupa in Assam always among them. The famous fifty-one comes from the Pithanirnaya, which the historian D. C. Sircar dates to around 1700, and it alone gives every seat a body part, a goddess and a guardian Bhairava. The Devi Bhagavata gives 108 names of the Goddess at holy places.'],
    note: 'The older tellings of Daksha\'s sacrifice have no body to carry. In the Shiva Purana her body burns in the fire of yoga, and nothing is left. In the Kalika Purana, Brahma, Vishnu and Shani enter the body by yoga and it falls apart piece by piece. Sircar calls the carrying of the body a medieval addition to a much older story.' },
  { id: 'kaushiki', ring: 1, text: 'dm', title: 'Kaushiki and the Proposal', deva: 'कौशिकी', ref: 'Devi Mahatmya 5 (Markandeya Purana 85)', url: MP(117163),
    tale: ['Two demon brothers, Shumbha and Nishumbha, took heaven. The gods praised the Goddess who lives in every being as consciousness, hunger, sleep, faith and even error. Parvati came down to bathe in the Ganga, and from the sheath of her body stepped a radiant goddess, Kaushiki. Parvati herself turned dark, and was called Kalika.', 'The brothers heard of Kaushiki\'s beauty and sent a messenger to propose. She answered sweetly: she had made a foolish vow to marry only the one who defeats her in battle.'] },

  // ---------------------------------------------------------------- 2. Fulfiller of every hope
  { id: 'suratha', ring: 2, text: 'dm', title: 'The King and the Merchant', ref: 'Devi Mahatmya 1 and 13 (Markandeya Purana 81, 93)', url: MP(117155),
    tale: ['King Suratha lost his kingdom to enemies and his treasury to his own ministers. In the forest he met Samadhi, a merchant thrown out by his greedy family. Both asked the sage Medhas why they still ached for those who had betrayed them. The Great Illusion, he said, the Goddess herself, clouds even wise minds. Then he told them her three stories.', 'They worshipped her for three years. The king got his kingdom back, and the merchant got freedom from "I" and "mine".'],
    note: 'Later tradition links the three stories to Mahakali, Mahalakshmi and Mahasarasvati. The text itself does not name them.' },
  { id: 'promise', ring: 2, text: 'dm', title: 'Whenever Demons Rise', ref: 'Devi Mahatmya 11 (Markandeya Purana 91)', url: MP(117171),
    tale: ['With the demons gone, the gods praised her as Narayani, refuge of all. She made them a promise: whenever demons rise again, she will come down and destroy them.', 'She even named her future forms: Vindhyavasini, born to Yashoda; Raktadantika, teeth red with demon blood; Shatakshi, with a hundred eyes, in a hundred-year drought; Shakambhari, who feeds the world on greens; Durga, slayer of Durgama; Bhima; and Bhramari, queen of bees.'] },

  // ---------------------------------------------------------------- 3. Stirrer of all
  { id: 'madhu', ring: 3, text: 'dm', title: 'The Sleep of Vishnu', deva: 'योगनिद्रा', ref: 'Devi Mahatmya 1 (Markandeya Purana 81)', url: MP(117155),
    tale: ['Before the world began, Vishnu slept on the serpent in the endless ocean, and two demons, Madhu and Kaitabha, were born from the wax of his ears. They went after Brahma, who sat on the lotus from Vishnu\'s navel.', 'Brahma could not wake Vishnu, so he praised the Goddess as Yoganidra, the sleep of Vishnu. She left Vishnu\'s body, and he woke. She clouded the demons\' minds, and they asked to die where there was no water. He laid them across his thighs and cut off their heads.'] },
  { id: 'chamunda', ring: 3, text: 'dm', title: 'Kali and Chamunda', deva: 'चामुण्डा', ref: 'Devi Mahatmya 7 (Markandeya Purana 87)', url: MP(117166),
    tale: ['The demon generals Chanda and Munda came to drag the Goddess away. Her face went black with rage, and from her frowning brow sprang Kali: gaunt, in a leopard skin and a garland of heads, mouth gaping, tongue lolling.', 'She crunched elephants and chariots in her jaws, cut off Chanda\'s head and cut down Munda, and laid both heads at the Goddess\'s feet. Because she brought Chanda and Munda, the Goddess said, the world will call her Chamunda.'],
    cosmos: [['kali', 'Kali']] },

  // ---------------------------------------------------------------- 4. Giver of all good fortune
  { id: 'light', ring: 4, text: 'dm', title: 'Born of Light', deva: 'तेजस्', ref: 'Devi Mahatmya 2 (Markandeya Purana 82)', url: MP(117157), light: true,
    tale: ['The buffalo demon Mahisha drove the gods out of heaven. Their fury poured out of them as light, which gathered into a blazing mountain and took the shape of a woman whose glow filled the three worlds.', 'Each god\'s light became part of her body: Shiva\'s her face, Vishnu\'s her arms, Agni\'s her three eyes. Then they armed her, each with something of his own.'],
    cosmos: [['durga', 'Durga']] },
  { id: 'lalita-born', ring: 4, text: 'lu', title: 'From the Fire of the Gods', deva: 'ललिता', ref: 'Lalitopakhyana 11 to 12 (Brahmanda Purana)', url: LU(362947),
    tale: ['When Shiva burned Kama to ash, one of his ganas shaped a man from the ashes, and Shiva brought him to life. He became Bhanda, a demon king who crushed the gods.', 'Indra dug a fire pit a yojana wide, and the gods offered their own flesh into it. From a wheel of light in the flames rose the Goddess, holding a noose, a goad, a sugarcane bow and five flower arrows.'],
    cosmos: [['lalita', 'Lalita']] },

  // ---------------------------------------------------------------- 5. Accomplisher of every aim
  { id: 'mahisha', ring: 5, text: 'dm', title: 'The Buffalo Demon', deva: 'महिषासुरमर्दिनी', ref: 'Devi Mahatmya 3 (Markandeya Purana 83)', url: MP(117158),
    tale: ['Mahisha fought her as a buffalo, then a lion, then a man with a sword, then an elephant, then a buffalo again. She drank, and laughed: "Roar, roar, fool, for a moment, while I drink."', 'She leapt on him and pressed his neck down with her foot. As he came half out of his own mouth, she cut off his head with her great sword.'],
    cosmos: [['mahishasura', 'Mahishasura']] },
  { id: 'bhanda', ring: 5, text: 'lu', title: 'Lalita\'s War', ref: 'Lalitopakhyana 17 to 30 (Brahmanda Purana)', url: LU(362967),
    tale: ['Lalita marched against Bhanda with her generals, Mantrini and the boar-faced Dandanatha, on great chariots; hers was the Chakraraja. When a demon hurled a yantra to drain her army\'s will, she laughed, and Ganesha appeared from her smile and smashed it with his tusks.', 'Her daughter Bala, always like a girl of nine, killed Bhanda\'s thirty sons. Lalita burned Bhanda and his city with the Mahakameshvara missile, and then her glance brought Kama back to life.'],
    cosmos: [['bhandasura', 'Bhandasura']] },

  // ---------------------------------------------------------------- 6. Protector of all
  { id: 'raktabija', ring: 6, text: 'dm', title: 'The Mothers and Raktabija', deva: 'मातृका', ref: 'Devi Mahatmya 8 (Markandeya Purana 88)', url: MP(117167), raktabija: true,
    tale: ['As the war grew, a power stepped out of each god in that god\'s shape: Brahmani on a swan, Maheshvari on a bull, Kaumari on a peacock, Vaishnavi on Garuda, Aindri on an elephant, Varahi and Narasimhi.', 'Then came Raktabija. Every drop of his blood that touched the ground became another Raktabija, until the field was full of him. The Goddess told Kali to open her mouth wide. Kali drank every drop before it fell, until he collapsed, drained.'],
    cosmos: [['raktabija', 'Raktabija']] },
  { id: 'alone', ring: 6, text: 'dm', title: 'I Am Alone', ref: 'Devi Mahatmya 10 (Markandeya Purana 90)', url: MP(117170),
    tale: ['When Nishumbha fell, Shumbha sneered that she won only because others fought for her. She answered: "I am alone in this world. Who else is there besides me? Look, these are my own powers." All the goddesses flowed back into her body.', 'They fought in the open sky with nothing underfoot. She threw him to the earth, and when he charged again, drove her trident into his chest. The whole earth shook.'],
    quote: 'The Goddess: <i>"I am alone in this world. Who else is there besides me?"</i> (Devi Mahatmya 10.3)' },

  // ---------------------------------------------------------------- 7. Remover of every ill
  { id: 'kama-back', ring: 7, text: 'lu', title: 'Desire Restored', ref: 'Lalitopakhyana 30 (Brahmanda Purana)', url: LU(362969),
    tale: ['Kama had been ash since Shiva\'s third eye burned him, and from his ashes had come Bhanda. When Bhanda was gone, Kama\'s wife Rati and the gods pleaded with the Goddess.', 'With a single side-glance, Lalita brought Kama back to life. What Shiva\'s fire ended, her look began again.'],
    cosmos: [['kama', 'Kama']] },

  // ---------------------------------------------------------------- 8. Giver of every attainment
  { id: 'mahavidyas', ring: 8, text: 'mv', title: 'The Ten Wisdom Goddesses', deva: 'दशमहाविद्या', ref: 'Mahabhagavata Purana 8 to 9 and Brihaddharma Purana, Madhya Khanda 6', mahavidya: true,
    tale: ['When Shiva refused to let Sati go to her father\'s sacrifice, she grew terrible, and as he turned to flee, she appeared in ten forms, one in every direction, until he gave way.', 'These are the Mahavidyas, the ten Wisdom Goddesses: Kali, Tara, Tripura Sundari, Bhuvaneshvari, Chhinnamasta, Bhairavi, Dhumavati, Bagalamukhi, Matangi and Kamala.'],
    note: 'This is the most common order today, after David Kinsley. The lists vary: the Brihaddharma Purana\'s ten leave out Bhairavi and count Shodashi and Sundari separately.',
    cosmos: [['dasha-mahavidya', 'The Mahavidyas']] },
  { id: 'navadurga', ring: 8, text: 'dm', title: 'Nine Forms for Nine Nights', deva: 'नवदुर्गा', ref: 'Devi Kavacha 3 to 5', navaratri: true,
    tale: ['A hymn recited before the Devi Mahatmya, the Armour of the Goddess, names her nine forms: Shailaputri, daughter of the mountain; Brahmacharini, the ascetic; Chandraghanta, with the crescent bell; Kushmanda; Skandamata, mother of Skanda; Katyayani; Kalaratri, the dark night; Mahagauri, the radiant white one; and Siddhidatri, giver of perfections.', 'Worshipping one form on each night of Navaratri is living tradition, not scripture.'] },

  // ---------------------------------------------------------------- 9. Made of all bliss: the bindu
  { id: 'ardhanari', ring: 9, text: 'sp', title: 'The Lord Who Is Half Woman', deva: 'अर्धनारीश्वर', ref: 'Shiva Purana, Shatarudra Samhita 3', url: SP(226399), join: true,
    tale: ['Brahma\'s creatures would not multiply, because the female had not yet come forth from Shiva. Brahma did fierce penance, and Shiva appeared to him half man and half woman. Then Shiva separated the Goddess from his body.', 'Brahma praised her, asked for the power to create women, and begged her to be born as Daksha\'s daughter. She agreed, and sent forth from between her brows a Shakti as radiant as herself. Then she returned into Shiva\'s body.'],
    quote: '<i>"Thus implored by the Creator, the Supreme goddess consented and bestowed that power upon the Creator."</i> (Shatarudra 3.23)', cosmos: [['ardhanarishvara', 'Ardhanarishvara']] },
  { id: 'stir', ring: 9, text: 'sl', title: 'Without Her, He Cannot Stir', ref: 'Soundarya Lahari 1',
    tale: ['The Soundarya Lahari, the Wave of Beauty, opens with a bold claim. Only when Shiva is joined with Shakti does he have the power to create. Without her, the god cannot so much as stir.', 'If even Brahma, Vishnu and Shiva worship you, the poet asks, how can one without merit dare to bow to you, or praise you?'],
    quote: '<i>"Otherwise the God is not able even to stir."</i> (Soundarya Lahari 1, tr. Subrahmanya Sastri and Srinivasa Ayyangar, 1937)',
    note: 'The hymn is traditionally credited to Adi Shankara. Scholars treat that as tradition, not proven fact.' },
  { id: 'trinity', ring: 9, text: 'db', title: 'She Gives the Gods Their Work', ref: 'Devi Bhagavata 3.3 to 3.6', url: DB(57136),
    tale: ['In the Devi Bhagavata, Brahma, Vishnu and Shiva are carried to her island and see her as the mother of all. She gives each god his companion: Sarasvati to Brahma, Lakshmi to Vishnu, and Kali to Shiva.', 'And she gives them their tasks, to create, to preserve and to destroy. The three great gods work by her power.'] },
  { id: 'devi-gita', ring: 9, text: 'db', title: 'Before Creation, I Alone', ref: 'Devi Bhagavata 7.31 to 40, the Devi Gita', url: DB(57423),
    tale: ['Near its end the Devi Bhagavata gives the Goddess her own Gita, taught to Himalaya, father of Parvati. It opens with a statement of who she is.', 'Before creation, she says, only she existed. Everything that follows, every world and every god, is her own unfolding.'],
    quote: 'The Goddess: <i>"Before the creation, I, only I, existed."</i> (Devi Bhagavata 7.32)' },
  { id: 'manidvipa', ring: 9, text: 'db', title: 'The Jewel Island', deva: 'मणिद्वीप', ref: 'Devi Bhagavata 12.10 to 12', url: DB(57413),
    tale: ['Above even Brahma\'s heaven, higher than Kailasa and Vaikuntha, lies Manidvipa, the Jewel Island, in an ocean of nectar. Wall after wall rings it, iron, copper, silver, gold and then gems, each brighter than the last.', 'At its heart stands the Chintamani palace. There the Goddess sits on a throne whose legs are Brahma, Vishnu, Rudra and Maheshvara, and whose seat is Sadashiva.'] },
];

export const THREADS = [
  { key: 'dm', name: 'The Devi Mahatmya', ids: ['suratha', 'madhu', 'light', 'mahisha', 'kaushiki', 'chamunda', 'raktabija', 'alone', 'promise'] },
  { key: 'lalita', name: 'Lalita', ids: ['lalita-born', 'bhanda', 'kama-back', 'manidvipa'] },
  { key: 'sati', name: 'From Shiva\'s body to the world', ids: ['ardhanari', 'mahavidyas', 'peethas', 'kaushiki'] },
];

// Born of Light: who gave what (Markandeya Purana 82.13 to 82.30, Pargiter; research/devi-mahatmya.md).
export const GODS = [
  { name: 'Shiva', part: 'her face', gift: 'a trident, drawn from his own', short: 'Trident', ref: 'MP 82.13, 82.20', color: '#8fb8ff' },
  { name: 'Vishnu', part: 'her arms', gift: 'a discus, drawn from his own', short: 'Discus', ref: 'MP 82.13, 82.20', color: '#6f9fd8' },
  { name: 'Varuna', part: 'her thighs and shanks', gift: 'a conch, and a noose', short: 'Conch and noose', ref: 'MP 82.14, 82.21, 82.23', color: '#5fd0bd' },
  { name: 'Agni', part: 'her three eyes', gift: 'a spear', short: 'Spear', ref: 'MP 82.16, 82.21', color: '#ff7a2f' },
  { name: 'Vayu', part: 'her ears', gift: 'a bow and two quivers of arrows', short: 'Bow and quivers', ref: 'MP 82.17, 82.21', color: '#8fe3c7' },
  { name: 'Indra', part: 'her waist', gift: 'a thunderbolt drawn from his own, and the bell of his elephant Airavata', short: 'Thunderbolt and bell', ref: 'MP 82.14, 82.22', color: '#f1d597' },
  { name: 'Yama', part: 'her hair', gift: 'a staff, from his rod of death', short: 'Staff', ref: 'MP 82.13, 82.23', color: '#b08cff' },
  { name: 'Prajapati', part: 'her teeth', gift: 'a rosary', short: 'Rosary', ref: 'MP 82.16, 82.23', color: '#e8ecf2' },
  { name: 'Brahma', part: 'her feet', gift: 'a water pot', short: 'Water pot', ref: 'MP 82.15, 82.23', color: '#ffd38a' },
  { name: 'Surya, the Sun', part: 'her toes', gift: 'his rays, set in every pore of her skin', short: 'His rays', ref: 'MP 82.15, 82.24', color: '#ffb347' },
  { name: 'Kala, Time', part: null, gift: 'a sword and a spotless shield', short: 'Sword and shield', ref: 'MP 82.24', color: '#9aa3b5' },
  { name: 'The Ocean of Milk', part: null, gift: 'a pearl necklace and two garments that never wear out', short: 'Pearls and robes', ref: 'MP 82.25', color: '#dfe6ff' },
  { name: 'Vishvakarman', part: null, gift: 'a crest jewel, earrings, bracelets, anklets, rings, an axe and unbreakable armour', short: 'Ornaments, axe, armour', ref: 'MP 82.26 to 27', color: '#c9c6bd' },
  { name: 'The Ocean', part: null, gift: 'garlands of unfading lotuses, and a lotus to hold', short: 'Lotus garlands', ref: 'MP 82.28', color: '#7fb7ff' },
  { name: 'Himavat', part: null, gift: 'a lion to ride, and gems', short: 'Lion', ref: 'MP 82.29', color: '#f5ecd8' },
  { name: 'Kubera', part: 'her nose', gift: 'a drinking cup never empty of wine', short: 'Cup', ref: 'MP 82.15, 82.29', color: '#d9b26a' },
  { name: 'Shesha', part: null, gift: 'a serpent necklace set with great gems', short: 'Serpent necklace', ref: 'MP 82.30', color: '#8fe3c7' },
];

export const LIGHT = {
  ref: 'Devi Mahatmya 2 (Markandeya Purana 82)', title: 'Born of Light',
  tale: ['The gods\' anger at Mahisha poured out of them as light. It gathered into one blazing mountain, and became a woman whose glow filled the three worlds.'],
  hint: 'Tap a god to see what his light became, and what he gave her. Or gather all of it at once.',
  done: 'Everything she carries was given. Everything she is was theirs, gathered into one.',
  meta: `Pargiter's translation, Markandeya Purana 82.9 to 82.30 · <a href="${MP(117157)}" target="_blank" rel="noopener">Read the canto ↗</a>`,
};

export const RAKTABIJA = {
  ref: 'Devi Mahatmya 8 (Markandeya Purana 88)', title: 'Raktabija',
  tale: ['Every drop of his blood that touched the ground became another of him. Strike, and see.'],
  start: 'One demon. Strike him.',
  steps: ['His blood falls, and each drop stands up as another Raktabija.', 'The more he is struck, the more of him there are.', 'The field is filling with him.', 'Weapons only make more of him.', 'There is no end to him this way.'],
  kali: 'The Goddess tells Kali to open her mouth wide. She drinks every drop before it can fall.',
  end: 'Drained, Raktabija falls, and none of him rises again.',
  quote: null,
  meta: `<a href="${MP(117167)}" target="_blank" rel="noopener">Read the canto ↗</a>`,
};

export const SOURCES = 'Retold from Pargiter\'s translation of the Markandeya Purana (Devi Mahatmya), Vijnanananda\'s Devi Bhagavata, Tagare\'s Lalitopakhyana (Brahmanda Purana) and Shastri\'s Shiva Purana, read on wisdomlib.org; the Sri Yantra is drawn from Pustynski (Indian Journal of History of Science, 2014). References are on every card. Which ring each story sits in is this page\'s reading.';
