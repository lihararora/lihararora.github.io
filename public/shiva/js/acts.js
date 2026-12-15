// The five acts, the seven books, and the stories added to cover every book.
// Stories marked verify: true are drafted from chapter titles or general knowledge and must be checked
// against Shastri's translation before publishing (see research/to-verify.md).

const WL = 'https://www.wisdomlib.org/hinduism/book/shiva-purana-english/d/doc';
const u = (doc) => `${WL}${doc}.html`;

// Vidyeshvara 10.6 to 8 pairs the five acts with the five elements. Tradition pairs the five syllables
// with the same elements; Shatarudra 1.44 to 48 pairs the five faces with them.
export const ACTS = [
  { key: 'na', syl: 'न', name: 'Na', act: 'Creation', skt: 'srishti', el: 'Earth', face: 'Sadyojata', color: '#d9b26a', shape: 'square',
    line: 'He creates.', about: 'How things begin: the pillar without end, the shape of the world, and the many beings born of Shiva and the Goddess.' },
  { key: 'ma', syl: 'म', name: 'Ma', act: 'Preservation', skt: 'sthiti', el: 'Water', face: 'Vamadeva', color: '#6f9fd8', shape: 'crescent',
    line: 'He holds.', about: 'What keeps the world going: a poison held in the throat, a city held on a trident, twelve places where he chose to stay.' },
  { key: 'shi', syl: 'शि', name: 'Shi', act: 'Dissolution', skt: 'samhara', el: 'Fire', face: 'Aghora', color: '#ff7a2f', shape: 'triangle',
    line: 'He burns.', about: 'What ends: a sacrifice without him, desire, three cities, demons who made themselves nearly unkillable, and in the end, Time.' },
  { key: 'va', syl: 'वा', name: 'Va', act: 'Concealment', skt: 'tirobhava', el: 'Air', face: 'Tatpurusha', color: '#8fe3c7', shape: 'hexagram',
    line: 'He hides.', about: 'Shiva in disguise: an old ascetic, a hunter, a yaksha with a blade of grass. Illusion that humbles, tests, and teaches.' },
  { key: 'ya', syl: 'य', name: 'Ya', act: 'Grace', skt: 'anugraha', el: 'Sky', face: 'Ishana', color: '#c9a6ff', shape: 'circle',
    line: 'He frees.', about: 'Grace that arrives anyway: to a hunter who did not know he was praying, to a demon on a trident, to a boy told he would die.' },
];

export const BOOKS = [
  { key: 'vidyeshvara', name: 'Vidyeshvara Samhita', short: 'Vidyeshvara', chapters: 25, color: '#f1d597', about: 'Rites and their meaning: the linga, the pillar of fire, ash, rudraksha, bilva and the five syllables.' },
  { key: 'rudra', name: 'Rudra Samhita', short: 'Rudra', chapters: 197, color: '#ff9a5c', about: 'The heart of the Purana, in five parts: creation, Sati, Parvati, the sons, and the wars.' },
  { key: 'shatarudra', name: 'Shatarudra Samhita', short: 'Shatarudra', chapters: 42, color: '#c9a6ff', about: 'The hundred Rudras: Shiva\'s forms and incarnations.' },
  { key: 'kotirudra', name: 'Kotirudra Samhita', short: 'Kotirudra', chapters: 43, color: '#5fd0bd', about: 'The twelve jyotirlingas and the glory of Shivaratri.' },
  { key: 'uma', name: 'Uma Samhita', short: 'Uma', chapters: 51, color: '#f08fb0', about: 'Karma and the hells, gifts and penance, the shape of the world, death, and the Goddess\'s battles.' },
  { key: 'kailasa', name: 'Kailasa Samhita', short: 'Kailasa', chapters: 23, color: '#e8ecf2', about: 'The renunciant\'s path, Om, and the non-duality of Shiva.' },
  { key: 'vayaviya', name: 'Vayaviya Samhita', short: 'Vayaviya', chapters: 76, color: '#7fb7ff', about: 'Teachings told by Vayu, the wind: time, creation, the bound soul and its Lord.' },
];

// Which act each existing story belongs to: where its turning point lies.
export const PLACE = {
  'kama-born': 'na', 'a-wife': 'na', 'sati-born': 'na', 'parvati-born': 'na', kartikeya: 'na', ganesha: 'na',
  'sati-wed': 'ma', aparna: 'ma', race: 'ma', neelkantha: 'ma',
  grudge: 'shi', uninvited: 'shi', 'sati-fire': 'shi', virabhadra: 'shi', taraka: 'shi', kama: 'shi', tripura: 'shi', jalandhara: 'shi',
  'rama-test': 'va', stillness: 'va', jatila: 'va',
  'goat-head': 'ya', sandhya: 'ya', wedding: 'ya', andhaka: 'ya',
};

// New stories so that every book is covered. Same shape as content.js cards, plus act and book.
export const EXTRA = [
  // ---------------------------------------------------------------- Na: creation
  { id: 'pillar', act: 'na', book: 'vidyeshvara', title: 'The Pillar Without End', deva: 'लिङ्गोद्भव', ref: 'Vidyeshvara Samhita · ch. 6 to 9', url: u(225551),
    tale: ['Brahma and Vishnu quarrelled over which of them was lord, and turned their weapons on each other. Between them a column of fire blazed up, with no top and no bottom. Vishnu became a boar and dug for its root; Brahma became a swan and flew for its top. Neither found an end.',
      'Vishnu admitted it. Brahma claimed he had seen the top, with a falling ketaki flower as false witness. Then Shiva stepped out of the fire. He honoured Vishnu for his truth, denied Brahma temples, and barred the ketaki from his worship. The fire without end became the linga, small enough to worship.'],
    quote: 'Shiva to Vishnu: honoured <i>"because you strictly adhered to truth."</i> (Vidyeshvara 7.29 to 33)' },
  { id: 'ardhanari', act: 'na', book: 'shatarudra', title: 'Half Woman, Half Man', deva: 'अर्धनारीश्वर', ref: 'Shatarudra Samhita · ch. 3', url: u(226399),
    tale: ['The beings Brahma had made would not multiply, and he was distressed. No women had yet come forth, so he did penance, and Shiva came to him in a single body, half male and half female.',
      'Shiva drew the Goddess out of himself. Brahma bowed to her and asked for the power to create women, and for her to be born as Daksha\'s daughter. She granted the power, and from between her eyebrows made a Shakti as radiant as herself, who became Daksha\'s daughter. Then she went back into Shiva\'s body, and from then on creation went on through couples.'],
    quote: '<i>"When the subjects created by the Creator did not multiply, he was very much distressed and worried."</i> (Shatarudra 3.2)',
    cosmos: [['ardhanarishvara', 'Ardhanarishvara']] },
  { id: 'rudraksha', act: 'na', book: 'vidyeshvara', title: 'Tears That Became Trees', deva: 'रुद्राक्ष', ref: 'Vidyeshvara Samhita · ch. 25', url: u(225964),
    tale: ['After a long penance Shiva opened his eyes, and tears fell from them. Where they fell grew the rudraksha tree, the eye of Rudra.', 'Its beads, with one face to fourteen, are worn by his devotees. The Purana lists what each kind is for.'] },
  { id: 'uma-world', act: 'na', book: 'uma', title: 'The Shape of the World', ref: 'Uma Samhita · ch. 15, 17 to 19, 29 to 39', url: u(226545),
    tale: ['The Uma Samhita maps everything: the netherworlds below, Jambudvipa and the seven continents around it, the higher worlds and the planets above.', 'Then it tells how creation unfolded, through the family of Kashyapa and the long ages of the Manus, down to the kings of the solar line.'] },
  { id: 'vayu-creation', act: 'na', book: 'vayaviya', title: 'Creation, as the Wind Tells It', ref: 'Vayaviya Samhita · part 1, ch. 9 to 16', url: u(226645),
    tale: ['Vayu answers the sages\' question of how Shiva creates the world as his great sport. From Shiva together with Shakti came Maya, and from Maya the unmanifest. Shiva made Brahma and Vishnu from his own body, and in other ages each of the three gods brings forth the other two.',
      'Asked by Brahma to create, Rudra made beings just like himself, with matted hair, blue throats and three eyes, until Brahma asked him to stop. Then Shiva brought the Goddess out of his body, and from between her brows came a Shakti who was born as Daksha\'s daughter.'],
    quote: 'Vayu: <i>"From Shiva in association with Shakti Maya came into being and then the unmanifest from it."</i> (Vayaviya 1.9.3)' },

  // ---------------------------------------------------------------- Ma: preservation
  { id: 'kashi', act: 'ma', book: 'kotirudra', title: 'The City on the Trident', deva: 'काशी', ref: 'Kotirudra Samhita · ch. 22 to 23', url: u(226523),
    tale: ['Before creation, the formless became Shiva and Shakti, and built a city five kroshas wide. There Vishnu did penance, and from the lotus of his navel Brahma was born.', 'Shiva holds this city, Kashi, on his trident, so that it does not perish when the worlds dissolve. The linga called Avimukta, never forsaken, stays there always, and anyone who dies in Kashi is freed.'],
    quote: '<i>"At the close of the day of Brahma... it certainly does not perish."</i> (Kotirudra 22.23)', cosmos: [['kashi', 'Kashi']] },
  { id: 'twelve', act: 'ma', book: 'kotirudra', title: 'Twelve Lights', deva: 'ज्योतिर्लिङ्ग', ref: 'Kotirudra Samhita · ch. 1, 14 to 33', url: u(226440), twelve: true,
    tale: ['The Purana names twelve places where Shiva stays as a linga of light, from Somnath on the western sea to Kedarnath in the Himalaya and Rameshwaram at the southern tip.', 'Each one has its story of why he came, and why he stayed. Walk them on the map below.'] },
  { id: 'uma-gifts', act: 'ma', book: 'uma', title: 'What Sustains', ref: 'Uma Samhita · ch. 11 to 14', url: u(226545),
    tale: ['Against the dark road of sin, the Uma Samhita sets what holds a life up: the gift of food above all others, penance, the hearing of the Puranas, and generous giving of every kind.'] },
  { id: 'upamanyu', act: 'ma', book: 'vayaviya', title: 'Upamanyu and the Ocean of Milk', deva: 'उपमन्यु', ref: 'Vayaviya Samhita · part 1, ch. 34 to 35; Uma Samhita · ch. 1', url: u(226670),
    tale: ['The boy Upamanyu tasted milk at his uncle\'s hermitage and begged his mother for some. She was poor, and could only grind a few gleaned grains into a paste with water. Without Shiva\'s grace you cannot have milk, she told him, and taught him the five-syllable mantra.',
      'He did penance in the Himalaya, living on air, until the whole world blazed. Shiva came disguised as Indra and told him to abandon Rudra. Upamanyu readied a weapon to kill him, but Shiva showed himself and gave him an ocean of milk. Later Krishna, seeking a son, came to hear from him of Shiva\'s greatness.'],
    quote: 'His mother: <i>"Without the grace of Lord Shiva you cannot have milk."</i> (Vayaviya 1.34.27 to 28)' },

  // ---------------------------------------------------------------- Shi: dissolution
  { id: 'bhairava', act: 'shi', book: 'shatarudra', title: 'Bhairava', deva: 'भैरव', ref: 'Shatarudra Samhita · ch. 8 to 9', url: u(226404),
    tale: ['Brahma and Vishnu would not accept, even from the Vedas, that Shiva was supreme. A flame appeared, and from Shiva came the terrible Bhairava, who cut off Brahma\'s fifth head, the one that had spoken in contempt.', 'Carrying the skull, pursued by the sin of killing a brahmin, Bhairava wandered until he reached Kashi. There he was made its lord.'],
    note: 'In the pillar story (Vidyeshvara 8) Bhairava\'s sword is stopped. This is a separate story.', cosmos: [['bhairava', 'Bhairava']] },
  { id: 'ash', act: 'shi', book: 'vidyeshvara', title: 'Ash', deva: 'भस्म', ref: 'Vidyeshvara Samhita · ch. 24', url: u(225963),
    tale: ['Bhasma, sacred ash, is what remains when fire has taken everything else, and Shiva wears it. The Purana describes two kinds.', 'Worn in three lines across the forehead, the tripundra, it is said to burn away sins.'] },
  { id: 'uma-hells', act: 'shi', book: 'uma', title: 'The Road After Death', ref: 'Uma Samhita · ch. 5 to 10, 16', url: u(226545),
    tale: ['The Uma Samhita names the great sins and the lesser ones, follows a soul down the road to Yama between his messengers, and describes the hells and their pains, and how a soul is lifted out of them.'] },
  { id: 'uma-goddess', act: 'shi', book: 'uma', title: 'The Goddess at War', ref: 'Uma Samhita · ch. 45 to 50', url: u(226545),
    tale: ['The book ends with the Goddess. As Mahakali, Mahalakshmi and Sarasvati she slays Dhumralochana, Chanda, Munda and Raktabija, and she appears again as Shatakshi, the hundred-eyed.'], cosmos: [['raktabija', 'Raktabija']] },
  { id: 'time', act: 'shi', book: 'vayaviya', title: 'The Glory of Time', deva: 'काल', ref: 'Vayaviya Samhita · part 1, ch. 7 to 8', url: u(226643),
    tale: ['Vayu told the sages that Time is the splendour of Shiva. The whole universe is in Time\'s control, and even Brahma, Vishnu and Rudra cannot cross the limits it sets. But Time is in Shiva\'s control, and he is not in its.',
      'Then Vayu measured it, from the blink of an eye up through days, years and ages. A thousand rounds of the four ages make one day of Brahma. Brahma\'s whole life is one day of Vishnu, and Vishnu\'s whole life is one day of Rudra.'],
    quote: 'Vayu: <i>"Kala is under the control of Shiva. Shiva is not subject to its control."</i> (Vayaviya 1.7.9)' },

  // ---------------------------------------------------------------- Va: concealment
  { id: 'narada', act: 'va', book: 'rudra', title: 'Narada\'s Pride', deva: 'नारद', ref: 'Rudra Samhita 2.1 · ch. 2 to 4', url: u(225968),
    tale: ['Narada did penance in a Himalayan cave, and Indra, afraid for his throne, sent Kama to break it. Kama failed, because Shiva had long ago placed that spot beyond desire\'s reach. Narada took the credit and boasted of it to Shiva, Brahma and Vishnu, though Shiva had told him to keep quiet.',
      'So, as Shiva willed, Vishnu conjured a city where the princess Shrimati was choosing a husband. Narada begged Vishnu for his handsome form and was given a monkey\'s face. Shrimati chose Vishnu. Seeing his face, Narada cursed Vishnu, then learned it had all been Shiva\'s illusion.'],
    quote: 'Shiva: <i>"Never speak like this anywhere else, especially in the presence of Vishnu."</i> (Rudra 2.1.2.32)',
    cosmos: [['narada', 'Narada']] },
  { id: 'grass', act: 'va', book: 'shatarudra', title: 'The Blade of Grass', deva: 'यक्षेश्वर', ref: 'Shatarudra Samhita · ch. 16', url: u(226412),
    tale: ['After the churning of the ocean the gods grew proud of their victory. A yaksha came and set a single blade of grass in front of them.', 'Not one of their weapons could cut it, not even Agni\'s fire or Vayu\'s wind. The yaksha was Shiva. "Do not be arrogant," he told them.'],
    quote: 'The yaksha to the gods: <i>"Do not be arrogant."</i> (Shatarudra 16.24 to 26)' },
  { id: 'kirata', act: 'va', book: 'shatarudra', title: 'The Hunter and Arjuna', deva: 'किरात', ref: 'Shatarudra Samhita · ch. 37 to 41', url: u(226433),
    tale: ['In exile, on Vyasa\'s advice, Arjuna went to a mountain by the Ganga to worship Shiva. Duryodhana sent the demon Muka against him in the form of a boar. Arjuna shot it, and so did a wild hunter who had come with a band of hunters. The boar fell dead.',
      'The hunter claimed the arrow, Arjuna would not give it up, and they fought. The hunter shattered Arjuna\'s weapons and armour. Then Arjuna, remembering Shiva\'s feet, seized the hunter by the feet. The hunter laughed and became Shiva, who had been testing him, and gave him the Pashupata missile.'],
    quote: 'Arjuna: <i>"This arrow had been discharged by me just now. How can it be yours?"</i> (Shatarudra 40.6)',
    cosmos: [['arjuna', 'Arjuna']] },
  { id: 'forms', act: 'va', book: 'shatarudra', title: 'A Hundred Forms', ref: 'Shatarudra Samhita · ch. 1 to 42', url: u(226396),
    tale: ['The Shatarudra Samhita, the book of a hundred Rudras, is a catalogue of Shiva\'s incarnations: Nandi and Bhairava, Sharabha and Grihapati, Durvasa, Hanuman and Pippalada, a dancer, a beggar, a swan, a bull, Ashvatthama, and the hunter who fought Arjuna.'],
    cosmos: [['hanuman', 'Hanuman'], ['durvasa', 'Durvasa']] },
  { id: 'uma-death', act: 'va', book: 'uma', title: 'Outwitting Death', ref: 'Uma Samhita · ch. 25 to 28', url: u(226545),
    tale: ['A book of signs: how to know when death is near, how a yogi escapes Time and reaches Shiva, and the Chayapurusha, the shadow person.'] },
  { id: 'wind', act: 'va', book: 'vayaviya', title: 'Told by the Wind', deva: 'वायु', ref: 'Vayaviya Samhita · part 1, ch. 1 to 6', url: u(226636),
    tale: ['The last book is set in the Naimisha forest, where the sages had gathered. Vayu, the wind, came among them, and the teachings that follow are his: the principles of Shiva\'s worship, Time, creation, and the vow of the Pashupatas.'] },

  // ---------------------------------------------------------------- Ya: grace
  { id: 'hunter', act: 'ya', book: 'kotirudra', title: 'The Hunter\'s Night', deva: 'शिवरात्रि', ref: 'Kotirudra Samhita · ch. 40', url: u(226541), ratri: true,
    tale: ['The hunter Gurudruha waited all night in a bilva tree for game, and in each watch his leaves and water fell on a linga he had never noticed. He spared a family of deer who came back to keep their word.', 'At dawn Shiva appeared and granted him union with himself, though he had never meant to pray.'],
    quote: '<i>"Even after performing this rite in utter ignorance he attained Sayujya."</i> (Kotirudra 40.97)' },
  { id: 'nandi', act: 'ya', book: 'shatarudra', title: 'Nandi', deva: 'नन्दी', ref: 'Shatarudra Samhita · ch. 6 to 7', url: u(226402),
    tale: ['The sage Shilada did penance for a son who would never die, and Shiva promised to be born to him as Nandin. The boy had three eyes and four arms. At seven, two sages told him he would die within a year.', 'He did not turn to learning. He went to the forest to worship, and Shiva made him deathless, crowned him leader of the ganas, and married him to Suyasha, daughter of the Maruts.'],
    quote: 'Nandi: <i>"By worshipping great god, I will conquer death, not otherwise."</i> (Shatarudra 6.61)', cosmos: [['nandi', 'Nandi']] },
  { id: 'gunanidhi', act: 'ya', book: 'rudra', title: 'The Thief Who Lit a Lamp', deva: 'गुणनिधि', ref: 'Rudra Samhita 2.1 · ch. 17 to 19', url: u(226015),
    tale: ['Gunanidhi, son of the learned brahmin Yajnadatta, gambled away his mother\'s money and his father\'s ring, and his father cast him off. Starving, he smelled the offerings at a Shiva temple on Shivaratri and slipped in to steal them. The lamp was dim, so he tore a strip from his garment for a wick.',
      'He was caught and killed, but Shiva\'s attendants took him from Yama\'s, for that lamp had burned his sins away. Reborn as Dama, son of the king of Kalinga, he kept every Shiva temple lit, and in a later age became Kubera, lord of wealth and Shiva\'s friend.'],
    quote: 'Shiva to Kubera: <i>"My friendship with you shall remain for ever."</i> (Rudra 2.1.19.26)',
    cosmos: [['kubera', 'Kubera']] },
  { id: 'kailasa', act: 'ya', book: 'kailasa', title: 'Om, and the One Who Renounces', deva: 'प्रणव', ref: 'Kailasa Samhita · ch. 3 to 17', url: u(226612),
    tale: ['The Kailasa Samhita is for those who give everything up: how a sannyasin lives each day, how Om is to be understood as Shiva himself, and the teaching that Shiva and the self are not two.'], cosmos: [['om', 'Om']] },
  { id: 'pashupata', act: 'ya', book: 'vayaviya', title: 'The Bound Soul and Its Lord', deva: 'पशुपति', ref: 'Vayaviya Samhita · part 1, ch. 5 to 6, 33', url: u(226641),
    tale: ['Vayu names three things: pashu, the bound soul; pasha, the noose that binds it; and Pati, the Lord beyond both. Every living being, from Brahma down to things that cannot move, is a pashu, bound by the noose and fed on joy and misery. Shiva is the Lord who sets it free.',
      'Freedom comes by his grace, through knowing him. Later Vayu teaches the Pashupata vow: a fire rite, its ash smeared over the whole body, and the three lines on the brow. The vow is said to end the state of being a pashu.'],
    quote: '<i>"These Pashus are bound with Pasha (noose) and are fed upon joy and misery as their fodder."</i> (Vayaviya 1.5.62)' },
];

// The life threads drawn across the star, in story order.
export const THREADS = [
  { key: 'goddess', name: 'The Goddess\'s two lives', ids: ['kama-born', 'sandhya', 'a-wife', 'sati-born', 'sati-wed', 'rama-test', 'grudge', 'uninvited', 'sati-fire', 'virabhadra', 'goat-head', 'stillness', 'parvati-born', 'taraka', 'kama', 'aparna', 'jatila', 'wedding', 'kartikeya', 'ganesha', 'race'] },
  { key: 'demons', name: 'The demons\' downfall', ids: ['taraka', 'kartikeya', 'tripura', 'jalandhara', 'andhaka'] },
];

// What came from Shiva's own body (for "Born of Shiva"), all verified in research notes.
export const BORN = [
  { from: 'Third eye', what: 'Fire that burned Kama, then the fire under the sea', ref: 'Rudra 2.3.19 to 20', id: 'kama' },
  { from: 'Forehead fire', what: 'Jalandhara, cast into the ocean', ref: 'Rudra 2.5.13 to 14', id: 'jalandhara' },
  { from: 'Matted hair', what: 'Virabhadra and Mahakali', ref: 'Rudra 2.2.32', id: 'virabhadra' },
  { from: 'Tears', what: 'The rudraksha tree', ref: 'Vidyeshvara 25', id: 'rudraksha' },
  { from: 'Sweat', what: 'Andhaka, with the moisture of Parvati\'s hands', ref: 'Rudra 2.5.42', id: 'andhaka' },
  { from: 'Seed', what: 'Kartikeya, carried by Agni and the Ganga', ref: 'Rudra 2.4.2 to 3', id: 'kartikeya' },
  { from: 'His own promise', what: 'Nandi, born to the sage Shilada', ref: 'Shatarudra 6', id: 'nandi' },
  { from: 'His toe, in the water', what: 'The Sudarshana discus', ref: 'Rudra 2.5.24', id: 'jalandhara' },
];
export const BORN_OF_PARVATI = { from: 'The Goddess alone', what: 'Ganesha, shaped from her body; Shiva had no part in it', ref: 'Rudra 2.4.13', id: 'ganesha' };

// Masks: who was really under each disguise (for the Va chapter).
export const MASKS = [
  { seen: 'A very old brahmin with an umbrella and a staff, mocking Shiva', real: 'Shiva, testing Parvati', ref: 'Rudra 2.3.26', id: 'jatila' },
  { seen: 'A naked ascetic blocking the road to Kailasa', real: 'Shiva, testing Indra\'s pride', ref: 'Rudra 2.5.13', id: 'jalandhara' },
  { seen: 'A yaksha with a single blade of grass', real: 'Shiva, humbling the gods', ref: 'Shatarudra 16', id: 'grass' },
  { seen: 'A wild hunter claiming the arrow in Arjuna\'s boar', real: 'Shiva, testing Arjuna', ref: 'Shatarudra 41', id: 'kirata' },
  { seen: 'Sita, alone in the Dandaka forest', real: 'Sati, testing Rama. He saw through it at once.', ref: 'Rudra 2.2.24', id: 'rama-test' },
  { seen: 'A terrifying groom: five faces, ash, a skull', real: 'Shiva, humbling Mena\'s pride, then shining like a thousand suns', ref: 'Rudra 2.3.43 to 45', id: 'wedding' },
];
