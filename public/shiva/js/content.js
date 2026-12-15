// Content for /shiva, retold from the Shiva Purana in J. L. Shastri's translation (Motilal Banarsidass, 1950).
// Every card cites its book and chapter; research notes with verse numbers are in research/*.md.
// Rules: plain English, no em or en dashes, nothing credited to the Shiva Purana that it does not say.

const WL = 'https://www.wisdomlib.org/hinduism/book/shiva-purana-english/d/doc';
const sati = (ch) => `${WL}${226000 + (ch >= 12 ? ch + 20 : ch + 19)}.html`; // Rudra Samhita 2.2, chapter n

// ------------------------------------------------------------------ the pillar (Vidyeshvara Samhita)
export const PILLAR = {
  opening: ['Before the worlds were settled, Brahma and Vishnu quarrelled.', 'Each claimed to be lord of all, and they turned their weapons on each other.'],
  pillar: ['Between them a column of fire blazed up, with no top in sight and no bottom.', { text: 'Astonished, they set out to find its ends.', small: true }],
  up: {
    start: ['Brahma became a swan and flew upward, in search of the top.', { text: 'Scroll to fly faster.', small: true }],
    milestones: [
      { at: 0.2, lines: ['Past the clouds.'] },
      { at: 0.38, lines: ['Past the stars.'] },
      { at: 0.56, lines: ['Years went by. The fire went on.'] },
      { at: 0.74, lines: ['A ketaki flower came drifting down.', { text: '"I have been falling from the middle of this column for many years," it said. "You will never see the top."', small: true }] },
    ],
    end: ['Brahma asked the flower to bear false witness, and it agreed.', { text: 'Below, Vishnu admitted he had found no end. Brahma claimed he had seen the top, and the flower swore to it.', small: true }],
  },
  down: {
    start: ['Vishnu became a boar and dug downward, in search of the root.', { text: 'Scroll to dig faster.', small: true }],
    milestones: [
      { at: 0.2, lines: ['Through the earth.'] },
      { at: 0.4, lines: ['Through the worlds below.'] },
      { at: 0.6, lines: ['Years went by. The fire went on.'] },
      { at: 0.8, lines: ['There was no root.'] },
    ],
    end: ['Vishnu came back exhausted, and said plainly: I found no end.', { text: 'Brahma came back claiming he had seen the top, and a ketaki flower swore to it.', small: true }],
  },
  reveal: ['Then the fire opened, and Shiva stood within it.', { text: 'He honoured Vishnu for his truth. For the lie, Brahma would have no temples, and the ketaki flower no place in Shiva\'s worship. The fire without end grew small enough to worship, as the linga.', small: true }, { text: 'Vidyeshvara Samhita, ch. 6 to 9', small: true }],
};

// ------------------------------------------------------------------ the damaru: Sati, the stillness, Parvati
export const PARTS = [
  {
    key: 'sati', title: 'Sati', sub: 'The first life · Sati Khanda',
    chapters: [
      {
        id: 'kama-born', short: 'The laugh', title: 'The Laugh', ref: 'Rudra Samhita 2.2 · ch. 2 to 4', url: sati(2),
        tale: [
          'From Brahma\'s mind came a beautiful woman, Sandhya, and then Kama, god of desire, with a bow and five flower arrows. Brahma told him every mind would be his target, even those of Brahma, Vishnu and Shiva. Kama tried his arrows at once, and Brahma and his sons were overcome with desire for Sandhya.',
          'Shiva arrived and laughed at Brahma. Ashamed and angry, Brahma cursed Kama: when he tried his arrows on Shiva, the fire of Shiva\'s eye would burn him to ash. Then he softened it. When Shiva takes a wife, he said, Shiva will give you a body again.',
        ],
        note: 'This curse comes true much later, in Kama Burned.',
        cosmos: [['kama', 'Kama'], ['brahma', 'Brahma']],
        lesson: { kind: 'reading', text: 'Every ending in this story is planted at its beginning.', short: 'Every ending is planted at the beginning.', basis: 'Brahma to Kama: <i>"he will reduce you to ashes in the fire of his eye."</i> And: <i>"When Shiva takes to a wife He Himself will get you another body."</i> (2.2.3.75 to 76)' },
      },
      {
        id: 'sandhya', short: 'Sandhya', title: 'Sandhya\'s Penance', ref: 'Rudra Samhita 2.2 · ch. 5 to 7', url: sati(5),
        tale: [
          'Sandhya was ashamed that desire had touched even her. She resolved to atone by severe penance, to set a limit on desire for every creature, and then to give up her body in fire.',
          'On Mount Chandrabhaga the sage Vasishtha, sent in disguise, taught her a silent penance to Shiva. Shiva granted her wishes, and she was born again as Arundhati, who married Vasishtha.',
        ],
        cosmos: [['vasishtha', 'Vasishtha']],
        lesson: { kind: 'text', text: 'Shame, worked through, can become a boundary that protects others.', short: 'Shame can become a boundary that protects others.', basis: 'Her vow: <i>"No person shall be so lustful at the time of birth."</i> (2.2.5.29)' },
      },
      {
        id: 'a-wife', short: 'A wife for Shiva', title: 'A Wife for Shiva', ref: 'Rudra Samhita 2.2 · ch. 10 to 11', url: sati(10),
        tale: [
          'Still smarting from Shiva\'s laughter, Brahma asked Vishnu how the great ascetic could ever be brought to take a wife. Vishnu told him that Shiva is beyond all qualities and no one\'s son, and cannot be pushed. But the Goddess could take birth as a daughter, and she would surely become his wife.',
          'Daksha was to win her by penance. Brahma sang a hymn to the Goddess, Durga, and she agreed to be born.',
        ],
        cosmos: [['vishnu', 'Vishnu'], ['durga', 'Durga']],
        lesson: { kind: 'reading', text: 'Some things cannot be arranged. They can only be prayed for.', short: 'Some things cannot be arranged, only prayed for.', basis: 'Vishnu to Brahma: <i>"Meditate upon Shiva with that desire cherished in your heart."</i> (2.2.10.43)' },
      },
      {
        id: 'sati-born', short: "Daksha's daughter", title: "Daksha's Daughter", deva: 'सती', ref: 'Rudra Samhita 2.2 · ch. 12 to 15', url: sati(12),
        tale: [
          'Brahma asked Daksha to win the Goddess as his daughter, so Daksha meditated on her for three thousand divine years beside the Ocean of Milk. She came, and agreed to be born to him and to become Shiva\'s wife, on one condition: if he ever showed her less respect, she would leave the body he gave her.',
          'She was born to Daksha and his wife Virini, and named Uma. As a small girl she drew pictures of Shiva every day. Grown up, she kept a vow in every month of the year to win him.',
        ],
        cosmos: [['sati', 'Sati'], ['daksha', 'Daksha']],
        lesson: { kind: 'reading', text: 'Respect is the condition of every bond, even with the divine.', short: 'Respect is the condition of every bond.', basis: 'The Goddess to Daksha, before she is born: <i>"If in future you were to be less respectful to me I will cast off my body."</i> (2.12.34)' },
      },
      {
        id: 'sati-wed', short: 'The marriage', title: 'The Marriage', ref: 'Rudra Samhita 2.2 · ch. 17 to 20', url: sati(17),
        tale: [
          'When her vows were done, Shiva appeared and offered her a boon. Too shy to say it plainly, she asked for a worthy husband, and he answered before she had finished: be my wife. She asked him to marry her properly, before her father, and Daksha agreed.',
          'At the wedding Brahma, the priest, glimpsed Sati\'s face and was overcome with desire. Shiva would have killed him, but Vishnu pleaded for him: the three of them, he said, are one self.',
        ],
        lesson: { kind: 'text', text: 'Nothing is hidden from the one who is present in everything.', short: 'Nothing is hidden from the one in everything.', basis: 'Shiva to Brahma: <i>"Just as the oil is latent in the gingelly seed so also I am present within everything."</i> (2.19.33)' },
      },
      {
        id: 'rama-test', short: 'Testing Rama', title: 'Testing Rama', ref: 'Rudra Samhita 2.2 · ch. 24 to 25', url: sati(24),
        tale: [
          'In the Dandaka forest Shiva saw Rama searching for his lost Sita, and bowed to him. Sati was puzzled. Why would the lord of all bow to a grieving prince? Shiva said Rama was Vishnu himself, and when she doubted it, he told her to test Rama for herself.',
          'She took Sita\'s form. Rama knew her at once, bowed, and asked where Shiva was. Ashamed, she said nothing to Shiva about it. He saw the truth in meditation, and in his mind gave her up as his wife, to keep an old promise.',
        ],
        note: 'In the popular telling (the Ramcharitmanas) Sati tests Rama against Shiva\'s advice. In the Shiva Purana he suggests the test himself, and the chapter ends by saying the two were never really apart.',
        cosmos: [['rama', 'Rama']],
        lesson: { kind: 'reading', text: 'Doubt is no sin. Hiding what you found is what divides.', short: 'Doubt is no sin; hiding what you found divides.', basis: 'Sati\'s regret: <i>"I did not accept Shiva\'s explanation."</i> (2.25.42) The chapter adds that the two are one, <i>"like words and their meanings."</i> (2.25.69)' },
      },
      {
        id: 'grudge', short: "Daksha's grudge", title: "Daksha's Grudge", ref: 'Rudra Samhita 2.2 · ch. 26', url: sati(26),
        tale: [
          'At a great sacrifice at Prayaga, everyone honoured Daksha when he arrived, but Shiva stayed seated and did not bow. Daksha, proud and stung, called him a haunter of cremation grounds before the whole assembly, and barred him from any share in sacrifices.',
          'Nandi, Shiva\'s bull, cursed him back: Daksha would soon have the face of a goat. Shiva only laughed. He calmed Nandi, and said he had not really been cursed at all.',
        ],
        cosmos: [['nandi', 'Nandi']],
        lesson: { kind: 'text', text: 'Be free from anger, even when you are insulted.', short: 'Be free from anger, even when insulted.', basis: 'Shiva to Nandi: <i>"Be free from anger and other emotions."</i> (2.26.49) <i>"In reality I am all."</i> (2.26.48)' },
      },
      {
        id: 'uninvited', short: 'The uninvited', title: 'The Sacrifice Without Shiva', ref: 'Rudra Samhita 2.2 · ch. 27 to 28', url: sati(27),
        tale: [
          'Daksha held a grand sacrifice at Kanakhala and invited every god and sage, except Shiva and Sati. The sage Dadhichi warned that no sacrifice is complete without Shiva. Daksha mocked him, and Dadhichi walked out, foretelling ruin.',
          'Sati saw the Moon travelling to the festival and asked Shiva to go with her. He advised against it: to go uninvited to an enemy\'s house brings disgrace worse than death. When she insisted, he let her go, on his own bull, with sixty thousand attendants.',
        ],
        note: 'Many retellings say Shiva forbade her. In the Purana he advises against it, then gives his "willing permission" (2.28.36).',
        lesson: { kind: 'text', text: 'A ritual without the divine at its centre is no sacrifice at all.', short: 'A ritual without the divine is no sacrifice.', basis: 'Dadhichi: <i>"The sacrifice cannot be perfect and complete without the noble-souled, trident-holder Shiva."</i> (2.27.27)' },
      },
      {
        id: 'sati-fire', short: "Sati's fire", title: "Sati's Fire", ref: 'Rudra Samhita 2.2 · ch. 29 to 30', url: sati(29),
        tale: [
          'Her mother and sisters welcomed her, but her father turned away, and there was a share set out for every god but Shiva. Sati rebuked them all: whoever reviles Shiva, and whoever stands and listens, both fall.',
          'When Daksha answered with more insults, she said she wanted nothing more of the body born from him. She sat on the ground, closed her eyes and entered yoga, drew her breath up to the point between her brows, and burned in a fire from within until only ash was left.',
        ],
        note: 'She does not leap into the sacrificial fire, as many retellings have it. The Purana describes a yogic fire from within (2.30.2 to 8).',
        lesson: { kind: 'text', text: 'If you cannot stop the slander of what is sacred, do not stay to hear it.', short: 'If you cannot stop slander, do not stay to hear it.', basis: '<i>"If he is not powerful enough let the sensible man close his ears and quit the place."</i> (2.29.41)' },
      },
      {
        id: 'virabhadra', short: 'Virabhadra', title: 'Virabhadra', deva: 'वीरभद्र', ref: 'Rudra Samhita 2.2 · ch. 32 to 37', url: sati(32),
        tale: [
          'When Shiva heard, he plucked a lock of his matted hair and struck the mountain with it. The lock split in two. From one half rose Virabhadra, with a thousand arms, and from the other the terrible Mahakali.',
          'They fell on the sacrifice. The gods were routed, and the sacrifice itself fled as a deer and was beheaded. Daksha\'s neck, hardened by his own yogic power, would not yield to the sword, so Virabhadra wrenched the head off and threw it into the sacrificial fire.',
        ],
        cosmos: [['veerabhadra', 'Virabhadra']],
        lesson: { kind: 'reading', text: 'What pride shuts out returns as the force that undoes it.', short: 'What pride shuts out returns to undo it.', basis: 'Dadhichi had warned Daksha: <i>"Indeed your destruction is imminent in this very sacrifice."</i> (2.27.47)' },
      },
      {
        id: 'goat-head', short: "The goat's head", title: "The Goat's Head", ref: 'Rudra Samhita 2.2 · ch. 40 to 43', url: sati(42),
        tale: [
          'The gods, Vishnu among them, went to Kailasa and admitted their fault. They found Shiva seated under a banyan tree, teaching, calm. He came to the ruined sacrifice and had the head of the sacrificial goat joined to Daksha\'s body.',
          'Daksha woke as if from sleep, his hatred gone, and finished the sacrifice with Shiva\'s full share. Nandi\'s curse had come true, and had become a mercy.',
        ],
        lesson: { kind: 'text', text: 'Hatred recoils on the one who hates.', short: 'Hatred recoils on the one who hates.', basis: 'Shiva: <i>"The destruction of the sacrifice of Daksha was not done by me. If anyone hates another it will recoil on him alone."</i> (2.42.5 to 6)' },
      },
    ],
  },
  {
    key: 'still', title: 'Stillness', sub: 'The narrow waist',
    chapters: [
      {
        id: 'stillness', short: 'Stillness', title: 'Grief, and Then Stillness', deva: 'समाधि', ref: 'Rudra Samhita 2.3 · ch. 1 and 10', url: `${WL}226074.html`,
        tale: [
          'Back on Kailasa, Shiva spoke of Sati for days. Then grief took him. He cast off his clothes and wandered through all the worlds looking for her, and when he could not find her anywhere, he returned to the mountain and sat down in a long trance, to end his sorrow.',
          'Sati had already chosen where she would return. Slighted at her father\'s sacrifice, she had thought of Mena, wife of the mountain king Himavat, who had long worshipped her: I shall be her daughter.',
        ],
        note: 'There is no corpse to carry here, and no Shakti peethas: her body is already ash (2.2.30.8). That story comes from Shakta texts such as the Devi Bhagavata and the Kalika Purana.',
        lesson: { kind: 'reading', text: 'Even the lord of yogis grieves. He turns grief into stillness, not ruin.', short: 'Even the lord of yogis grieves; he turns it into stillness.', basis: '<i>"He bewailed her and narrated her good qualities"</i>, then <i>"entered into trance for the destruction of misery."</i> (2.3.10.8 to 11)' },
      },
    ],
  },
  {
    key: 'parvati', title: 'Parvati', sub: 'The second life · Parvati and Kumara Khandas',
    chapters: [
      {
        id: 'parvati-born', short: 'Daughter of the mountain', title: 'Daughter of the Mountain', deva: 'पार्वती', ref: 'Rudra Samhita 2.3 · ch. 6 and 8', url: `${WL}226070.html`,
        tale: [
          'The Goddess was born again, at midnight in spring, to Himavat, lord of the mountains, and his wife Mena. She showed Mena her divine form first, and only then became a baby.',
          'When the sage Narada read her palm, he alarmed her parents: her husband would be a naked yogi with no mother or father, careless of honour, dressed in ill omen. Then he explained. This was Shiva, in whom such faults are virtues, and she could win him by penance.',
        ],
        cosmos: [['parvati', 'Parvati'], ['himavan', 'Himavat']],
        lesson: { kind: 'text', text: 'What looks like a flaw in the truly great is no flaw at all.', short: 'In the truly great, a flaw is no flaw.', basis: 'Narada, in close paraphrase: a defect brings no misery to one who is truly great, just as with the sun, fire and the Ganga. (2.3.8.20)' },
      },
      {
        id: 'taraka', short: "Taraka's boon", title: "Taraka's Boon", ref: 'Rudra Samhita 2.3 · ch. 15 to 17', url: `${WL}226079.html`,
        tale: [
          'The demon Taraka did fierce penance for centuries: standing on one toe, living on air, sitting among fires, hanging head down from a tree. Brahma granted what he asked. No one would equal his strength, and only a son born of Shiva could kill him.',
          'Taraka took Indra\'s elephant and Kubera\'s treasure, and made himself king of heaven. But Shiva sat in meditation, with no wife and no son. For the worlds to be saved, Shiva had to love again.',
        ],
        cosmos: [['tarakasura', 'Taraka']],
        lesson: { kind: 'reading', text: 'The cleverest boon carries its own undoing.', short: 'The cleverest boon carries its own undoing.', basis: 'Brahma expected Taraka to fall by his own sin, and told the gods: <i>"if there is a son born of Shiva, he alone can kill the demon Taraka."</i> (2.3.16.24 to 26)' },
      },
      {
        id: 'kama', short: 'Kama burned', title: 'Kama Burned', ref: 'Rudra Samhita 2.3 · ch. 17 to 20, 51', url: `${WL}226083.html`,
        tale: [
          'Indra sent Kama, god of desire, with his wife Rati and the Spring. As Parvati came to worship, Kama loosed his flower arrows, and for a moment Shiva looked at her and was stirred. Then he caught himself, searched for the cause, and saw Kama with his bow drawn. Fire leapt from his third eye, and Kama was ash.',
          'Rati fell weeping. Shiva promised that Kama would live again, bodiless until he was born as Pradyumna, son of Krishna. And at Shiva\'s own wedding, when Rati pleaded once more, his kind glance raised Kama from the ashes.',
        ],
        note: 'The Purana gives both endings: the promise of Pradyumna (2.3.19) and Kama restored at the wedding (2.3.51). The fire of the eye, it adds, became the fire under the sea (2.3.20).',
        cosmos: [['kama', 'Kama']],
        lesson: { kind: 'text', text: 'No one else gives us joy or sorrow. We reap what we have done.', short: 'No one else gives us joy or sorrow.', basis: 'The gods consoling Rati, in close paraphrase: everyone reaps the fruit of their own actions. (2.3.19.28)' },
      },
      {
        id: 'aparna', short: 'Aparna', title: 'Aparna', deva: 'अपर्णा', ref: 'Rudra Samhita 2.3 · ch. 21 to 22', url: `${WL}226086.html`,
        tale: [
          'Narada gave Parvati Shiva\'s five-syllable mantra and told her to win him by penance. She climbed to a peak later called Gaurishikhara. In summer she sat among fires, in the rains on bare rock, and through the winter in water.',
          'She lived on fruit, then on leaves, then on nothing at all, so the gods named her Aparna: she who gave up even leaves. She kept it up for three thousand years.',
        ],
        lesson: { kind: 'reading', text: 'What beauty and desire could not do, steadiness did.', short: 'What desire could not do, steadiness did.', basis: 'Kama\'s arrows had failed. Shiva to Parvati, after her penance: <i>"From today I am your slave bought by you by performing penance."</i> (2.3.28.44)' },
      },
      {
        id: 'jatila', short: 'The old ascetic', title: 'The Old Ascetic', ref: 'Rudra Samhita 2.3 · ch. 25 to 28', url: `${WL}226090.html`,
        tale: [
          'First the seven sages came to test her, and could not shake her. Then Shiva came himself, disguised as a very old brahmin with matted hair, an umbrella and a staff. He mocked the god she wanted: smeared with ash, carrying a skull, naked, poor, of unknown birth.',
          'Parvati\'s anger flared. She defended Shiva, refused to hear another word, and turned to leave. Then he showed his true form, and said her penance had bought him: from that day, he was hers.',
        ],
        note: 'Popular versions make the disguised Shiva a young student. The Purana says a very old man (2.3.26.3).',
        lesson: { kind: 'reading', text: 'Real devotion is not argued out of what it knows. It simply walks away.', short: 'Devotion is not argued out of what it knows.', basis: '<i>"Not only does he who disparages Shiva incur sin but also he who hears the same."</i> (2.3.28.37)' },
      },
      {
        id: 'wedding', short: 'The wedding', title: 'The Wedding', ref: 'Rudra Samhita 2.3 · ch. 43 to 49', url: `${WL}226107.html`,
        tale: [
          'Mena wanted to see the groom. Knowing her pride, Shiva staged a procession. Each splendid god who passed was not the groom, Narada told her. Then came ghosts and goblins, and at last Shiva on his bull: five faces, three eyes, ash, ten arms, a skull. Mena fainted, then raged, and refused every god who pleaded with her.',
          'So Shiva appeared as bright as a thousand suns, and Mena begged forgiveness. The family priest Garga began the rites. Asked his lineage, Shiva stayed silent, and Narada answered for him: sound itself is his family.',
        ],
        cosmos: [['narada', 'Narada']],
        lesson: { kind: 'reading', text: 'Pride sees the ash and misses the light.', short: 'Pride sees the ash and misses the light.', basis: 'The procession was <i>"the dispeller of Mena\'s pride"</i> (2.3.43.46), and <i>"a vision of Shiva is inaccessible to men without penance."</i> (2.3.45.40)' },
      },
      {
        id: 'kartikeya', short: 'Kartikeya', title: 'Kartikeya', deva: 'कार्तिकेय', ref: 'Rudra Samhita 2.4 · ch. 2 to 3, 9 to 10', url: `${WL}226122.html`,
        tale: [
          'Shiva\'s seed was too fiery for anyone to hold. Agni swallowed it in the form of a dove, and passed it on, until the Ganga carried it into a forest of reeds, where it became a radiant boy.',
          'Six women, the Krittikas, found him and quarrelled over who would nurse him, so he took six faces and drank from all six. Grown, and given a spear by Agni, he led the gods to war and struck Taraka down.',
        ],
        note: 'Popular tellings have the Krittikas carry the seed. Here they are his nurses. The carriers are six wives of the seven sages, and Arundhati alone refused (2.4.2).',
        cosmos: [['kartikeya', 'Kartikeya']],
        lesson: { kind: 'text', text: 'Whoever nurses and raises a child has a claim to that child.', short: 'Whoever raises a child has a claim to it.', basis: 'Said of the Krittikas: <i>"Verily he who nurses and nurtures the child has the right of possession over the son."</i> (2.4.3.34)' },
      },
      {
        id: 'ganesha', short: 'Ganesha', title: 'Ganesha', deva: 'गणेश', ref: 'Rudra Samhita 2.4 · ch. 13 to 18', url: `${WL}226133.html`,
        tale: [
          'Parvati wanted one attendant who was hers alone, since the ganas all answered to Shiva. So she shaped a son from the dirt of her own body and set him at her door. "You are my son," she told him. "You are my own."',
          'He would not let Shiva in. The ganas fought him and lost, and so did the gods, until Vishnu distracted him and Shiva cut off his head with the trident. Parvati\'s grief turned to fury. The gods went north and brought back the head of the first creature they met, a one-tusked elephant. Ganesha rose, and was made chief of the ganas, to be worshipped first of all.',
        ],
        note: 'The Purana itself mentions another version, from a different age, in which Ganesha\'s head is lost to Shani\'s glance (2.4.13.5).',
        cosmos: [['ganesha', 'Ganesha']],
        lesson: { kind: 'reading', text: 'Duty kept faithfully, even against the highest, is honoured in the end.', short: 'Duty kept faithfully is honoured in the end.', basis: 'He guarded the door as his mother asked. Afterwards the gods said: <i>"He shall be worshipped first and we shall be worshipped afterwards."</i> (2.4.18.23)' },
      },
      {
        id: 'race', short: 'Around the world', title: 'Around the World', ref: 'Rudra Samhita 2.4 · ch. 19 to 20', url: `${WL}226139.html`,
        tale: [
          'Both sons wanted to marry first, so their parents set a race: whoever went round the whole earth and came back first would marry first. Kartikeya set off at once. Ganesha seated his parents, worshipped them, and walked around them seven times.',
          'Whoever circles his parents, he said, has circled the earth. They agreed, and he married Siddhi and Buddhi. When Kartikeya returned, Narada told him he had been tricked. Hurt, he left for Mount Krauncha, and stayed unmarried.',
        ],
        note: 'The Purana does not pretend this was fair: Narada calls it a deception, and Kartikeya leaves in anger (2.4.20.25).',
        cosmos: [['siddhi-buddhi', 'Siddhi and Buddhi']],
        lesson: { kind: 'text', text: 'Your parents are the world you go around first.', short: 'Your parents are the world you go around first.', basis: 'Ganesha: <i>"He who worships his parents and circumambulates them, will certainly derive the fruit and merit of circumambulating the earth."</i> (2.4.19.39) Shiva: <i>"He who has intelligence possesses strength as well."</i> (2.4.19.52)' },
      },
    ],
  },
];

export const TRIPURA = {
  id: 'tripura', short: 'Tripura', ref: 'Rudra Samhita 2.5 · ch. 1 to 10', title: 'Tripura, the Three Cities',
  tale: [
    'Taraka\'s three sons, refused immortality, asked Brahma for three flying cities instead: of gold, silver and steel, in heaven, in the sky and on earth. The cities would join only once in a thousand years, and could be pierced only by a single arrow of Shiva.',
    'As long as the brothers worshipped him, Shiva would not touch them. Only when they were turned from dharma did he ride out, on a chariot made of the worlds, the sun and moon its wheels, Brahma at the reins. A mountain was his bow, the serpent king its string, and the arrow was Vishnu himself.',
  ],
  meta: `Shiva would not slay them while they were devoted: <i>"They should not be slain as long as they continue their devotion to me."</i> (2.5.3.7) · <a href="${WL}226151.html" target="_blank" rel="noopener">Read the chapter ↗</a> · <a href="/cosmos/#node=tripurasura">Tripura in the Cosmos</a>`,
  cities: [{ label: 'Gold', color: '#f1d597' }, { label: 'Silver', color: '#d8dde6' }, { label: 'Steel', color: '#8f98a6' }],
  waiting: 'A thousand years pass in a moment.',
  aligned: 'Midday, the Moon in Pushya: the three cities stand in one line.',
  after: 'One arrow, and the cities were ash. Only Maya, their builder, was spared.',
  lesson: { kind: 'text', text: 'Shiva shields even demons while they are devoted.', short: 'Shiva shields even demons while they are devoted.' },
};

export const BATTLES = [
  {
    id: 'jalandhara', short: 'Jalandhara', title: 'Jalandhara', ref: 'Rudra Samhita 2.5 · ch. 13 to 26', url: `${WL}226165.html`,
    tale: [
      'When proud Indra raised his thunderbolt at a naked ascetic on the road to Kailasa, the ascetic was Shiva, and fire blazed from his forehead eye. Shiva cast the fire into the ocean, where it became a boy: Jalandhara, whom only Shiva could kill.',
      'Jalandhara conquered heaven, and his wife Vrinda\'s faithfulness kept him safe. When he came to Parvati disguised as Shiva, she asked Vishnu to break that protection, and Vishnu deceived Vrinda by illusion. Vrinda cursed him and entered the fire. Shiva drew a wheel in the water with his toe, and with that discus, Sudarshana, cut Jalandhara down.',
    ],
    note: 'Here Vrinda curses Vishnu to lose his own wife and need the help of monkeys (2.5.23.44), and Tulasi grows from seed sown on her pyre (2.5.26). The curse that turns Vishnu to stone is not in this telling.',
    cosmos: [['jalandhara', 'Jalandhara']],
    lesson: { kind: 'reading', text: 'Even anger you have thrown away must one day be faced.', short: 'Anger thrown away must one day be faced.', basis: 'Jalandhara was born of the fire of Shiva\'s eye, cast into the sea (2.5.13.50), and only Shiva could end him (2.5.14.28).' },
  },
  {
    id: 'andhaka', short: 'Andhaka', title: 'Andhaka', ref: 'Rudra Samhita 2.5 · ch. 42 to 49', url: `${WL}226190.html`,
    tale: [
      'On Mount Mandara, Parvati playfully covered Shiva\'s eyes, and the worlds went dark. From the heat of his forehead and the moisture of her hands a blind, dark child was born. Shiva named him Andhaka, the blind one, and gave him to a childless demon king.',
      'Grown strong on Brahma\'s boons, Andhaka conquered heaven, and then desired the woman beside the ascetic on Mandara, not knowing she was Parvati. In the war that followed, Shiva impaled him on the trident. There Andhaka repented and praised him, and Shiva set him free and made him a leader of the ganas.',
    ],
    cosmos: [['andhaka', 'Andhaka']],
    lesson: { kind: 'reading', text: 'Even the worst wrong can end in grace, if it turns to surrender.', short: 'The worst wrong can end in grace.', basis: 'Andhaka on the trident: <i>"I am miserable and devoted. I have sought refuge in you."</i> (2.5.49.29)' },
  },
  {
    id: 'neelkantha', short: 'The blue throat', title: 'The Blue Throat', deva: 'नीलकण्ठ', ref: 'Shatarudra Samhita · ch. 16 and 22', url: `${WL}226412.html`,
    tale: [
      'When gods and demons churned the ocean of milk for nectar, the first thing to rise was a poison blazing like the fire at the end of the world. Gods and demons alike fled to Shiva. He drank it, and held it in his throat, which turned blue.',
    ],
    note: 'The Shiva Purana tells this briefly, outside the main story. The longest tellings are in the Bhagavata Purana and the Mahabharata.',
    lesson: { kind: 'text', text: '', basis: 'He <i>"retained obliquely the acute poison that he drank, in his neck"</i>, and became the Blue-necked. (Shatarudra 16.6 to 7)' },
  },
];

const KR = (doc) => `${WL}${doc}.html`; // Kotirudra Samhita chapters
export const JYOTIRLINGAS = [
  {
    id: 'jl-somnath', name: 'Somnath', deva: 'सोमनाथ', place: 'Prabhas, Saurashtra (Gujarat)', lat: 20.888, lon: 70.401, ref: 'Kotirudra · ch. 14', url: KR(226515), label: 'l',
    tale: ['Daksha gave his twenty-seven daughters to the Moon, but the Moon loved only Rohini. When he ignored every warning, Daksha cursed him to waste away. The Moon went to Prabhasa, worshipped an earthen linga and repeated the Mrityunjaya mantra for six months.', 'Shiva softened the curse: the Moon would wane for one fortnight and wax in the next. Shiva stayed there as Someshvara, Lord of the Moon.'],
    cosmos: [['somnath', 'Somnath'], ['chandra', 'Chandra']],
    lesson: { kind: 'reading', text: 'Grace does not always erase a curse. Sometimes it turns it into a rhythm.', basis: 'The waning stays, but the waxing returns, every month.' },
  },
  {
    id: 'jl-mallikarjuna', name: 'Mallikarjuna', deva: 'मल्लिकार्जुन', place: 'Srisailam (Andhra Pradesh)', lat: 16.074, lon: 78.868, ref: 'Kotirudra · ch. 15', url: KR(226516),
    tale: ['When Kartikeya came home and heard that Ganesha had married first, he bowed to his parents and left for Mount Krauncha, and refused every messenger they sent.', 'Shiva and Parvati followed him out of love, and when he moved further away, they stayed there in fiery form. Shiva visits him on the new moon, and Parvati on the full moon.'],
    cosmos: [['srisailam', 'Srisailam'], ['kartikeya', 'Kartikeya']],
    lesson: { kind: 'reading', text: 'Love follows even the child who walks away.', basis: '<i>"Shiva goes there on Amavasya day and Parvati on the Full Moon day."</i> (v. 17 to 18)' },
  },
  {
    id: 'jl-mahakala', name: 'Mahakaleshwar', deva: 'महाकाल', place: 'Ujjain (Madhya Pradesh)', lat: 23.183, lon: 75.768, ref: 'Kotirudra · ch. 16 to 17', url: KR(226517), dy: -6,
    tale: ['In Avanti a brahmin\'s four sons kept worshipping an earthen linga even after the demon Dushana, armed with Brahma\'s boons, ordered all worship of Shiva stopped. As the demon raised his weapon, the ground split and Shiva burst out as Mahakala, and burned him to ash with a single sound, "Hum".', 'The next chapter adds a second story: a five-year-old cowherd boy who worshipped a pebble as a linga, and found a golden temple where his hut had been.'],
    cosmos: [['ujjain', 'Ujjain']],
    lesson: { kind: 'reading', text: 'A pebble worshipped with a whole heart is enough.', basis: 'The cowherd boy copied the king\'s worship with a stone, and Shiva answered him too (ch. 17).' },
  },
  {
    id: 'jl-omkareshwar', name: 'Omkareshwar', deva: 'ओंकारेश्वर', place: 'Mandhata, on the Narmada (Madhya Pradesh)', lat: 22.246, lon: 76.151, ref: 'Kotirudra · ch. 18', url: KR(226519), dy: 10,
    tale: ['Narada visited the Vindhya mountain, who boasted that he lacked nothing. Narada sighed: Meru stands higher. Stung, Vindhya went to Omkara, made an earthen image and worshipped Shiva for six months.', 'Shiva granted his wish and stayed at the gods\' request. The linga became twofold: Shiva in the sacred syllable, as Omkara, and in the earthen image, as Parameshvara.'],
    lesson: { kind: 'reading', text: 'Envy can be the start of a pilgrimage, if it turns toward the divine.', basis: 'Vindhya went to worship because he was stung by a comparison (v. 4 to 14).' },
  },
  {
    id: 'jl-kedarnath', name: 'Kedarnath', deva: 'केदारनाथ', place: 'Himalaya (Uttarakhand)', lat: 30.735, lon: 79.067, ref: 'Kotirudra · ch. 19', url: KR(226520),
    tale: ['Nara and Narayana, forms of Vishnu, did penance at Badarikashrama and worshipped an earthen linga, and Shiva came to it every day. Pleased at last, he offered a boon, and they asked him to stay there in his own form for his devotees.', 'So Shiva remained at Kedara on the Himalaya. The same chapter tells how he fled the Pandavas as a buffalo, and stayed there when they caught him.'],
    cosmos: [['kedarnath', 'Kedarnath'], ['nara-narayana', 'Nara and Narayana']],
    lesson: { kind: 'reading', text: 'The best boon to ask for is one that serves others.', basis: 'Nara and Narayana asked nothing for themselves: only that Shiva stay, for his devotees (v. 1 to 11).' },
  },
  {
    id: 'jl-bhimashankar', name: 'Bhimashankar', deva: 'भीमशंकर', place: 'Sahyadri hills (Maharashtra)', lat: 19.072, lon: 73.536, ref: 'Kotirudra · ch. 20 to 21', url: KR(226521), label: 'l', dy: 8,
    tale: ['Bhima, son of Kumbhakarna, raged at Vishnu over his father\'s death. After a thousand years of penance he won great strength from Brahma, conquered the gods, and jailed a devout king.', 'The king kept worshipping an earthen linga in his cell. When Bhima struck it with his sword, Shiva sprang out, shattered his weapons and burned him to ash, and stayed there as Bhimashankara.'],
    note: 'The Purana is unclear about the place: it names Kamarupa (Assam) and the Sahya mountain. The temple near Pune is the usual identification.',
    lesson: { kind: 'reading', text: 'Worship that continues in a prison cell is the strongest kind.', basis: 'The king kept his worship even in Bhima\'s jail (ch. 20).' },
  },
  {
    id: 'jl-kashi', name: 'Kashi Vishwanath', deva: 'विश्वनाथ', place: 'Varanasi (Uttar Pradesh)', lat: 25.311, lon: 83.011, ref: 'Kotirudra · ch. 22 to 23', url: KR(226523),
    tale: ['Before creation, the formless became Shiva and Shakti and built a city five kroshas wide. Shiva holds this city, Kashi, on his trident, so that it never perishes when the worlds dissolve.', 'The linga called Avimukta, never forsaken, stays there forever, and anyone who dies in Kashi, of any birth, is liberated.'],
    cosmos: [['kashi', 'Kashi']],
    lesson: { kind: 'text', text: 'There is a place the end of the world does not touch.', basis: '<i>"At the close of the day of Brahma... it certainly does not perish."</i> (ch. 22 v. 23)' },
  },
  {
    id: 'jl-trimbakeshwar', name: 'Trimbakeshwar', deva: 'त्र्यंबकेश्वर', place: 'Brahmagiri, Nashik (Maharashtra)', lat: 19.932, lon: 73.531, ref: 'Kotirudra · ch. 24 to 27', url: KR(226525), label: 'l', dy: -6,
    tale: ['In a long drought the sage Gautama won from Varuna a pit of never-failing water on Brahmagiri. Jealous sages had Ganesha take the form of a feeble cow that dropped dead when Gautama touched it with a blade of grass.', 'Accused of killing a cow, Gautama worshipped earthen lingas in penance. Shiva declared him sinless, released the Ganga there as the river Gautami, and stayed as Tryambaka.'],
    lesson: { kind: 'reading', text: 'A false accusation, borne patiently, can bring a river.', basis: 'Gautama answered the plot with penance, not revenge (ch. 25 to 26).' },
  },
  {
    id: 'jl-vaidyanath', name: 'Vaidyanath', deva: 'वैद्यनाथ', place: 'Deoghar (Jharkhand)', lat: 24.493, lon: 86.7, ref: 'Kotirudra · ch. 28', url: KR(226529),
    tale: ['Ravana did penance south of the Himalaya, cutting off his heads one by one into the fire. Shiva restored them like a physician, a vaidya, and let him carry a linga to Lanka, warning that it would stay wherever it touched the ground.', 'On the way Ravana had to stop, and handed it to a cowherd, who set it down. It never moved again.'],
    note: 'The Purana names no town, only a cremation ground. Most pilgrims go to Deoghar in Jharkhand; Parli in Maharashtra also claims it.',
    cosmos: [['ravana', 'Ravana']],
    lesson: { kind: 'reading', text: 'You cannot carry the divine off for yourself.', basis: 'The linga stayed where it was set down, not where Ravana wanted it (v. 17 to 25).' },
  },
  {
    id: 'jl-nageshwar', name: 'Nageshwar', deva: 'नागेश्वर', place: 'near Dwarka (Gujarat)', lat: 22.336, lon: 69.087, ref: 'Kotirudra · ch. 29 to 30', url: KR(226530), label: 'l',
    tale: ['The demoness Daruka and her husband ruled a forest on the western sea and preyed on travellers. They imprisoned the merchant Supriya in their city, but he kept worshipping, and taught his fellow captives to say Namah Shivaya.', 'When the demons came to kill him, Shiva rose from the ground with a temple, destroyed them, and stayed there as Nageshvara.'],
    note: 'The Purana puts the forest on the western sea. Aundha Nagnath in Maharashtra also claims it, and the translator notes an old survey that agreed.',
    lesson: { kind: 'reading', text: 'Even in captivity, you can teach others to pray.', basis: 'Supriya taught the five syllables to the prisoners around him (ch. 29 v. 49).' },
  },
  {
    id: 'jl-rameshwaram', name: 'Rameshwaram', deva: 'रामेश्वर', place: 'Rameswaram island (Tamil Nadu)', lat: 9.288, lon: 79.317, ref: 'Kotirudra · ch. 31', url: KR(226532),
    tale: ['Rama reached the southern shore with Lakshmana, Hanuman and the army. Thirsty, he took water, then stopped: he had not yet worshipped Shiva. He made an earthen linga and prayed for victory over Ravana.', 'Shiva appeared and said, "May you be victorious." Rama asked him to stay there for the good of the world, and the linga became Rameshvara.'],
    cosmos: [['rameshwaram', 'Rameshwaram'], ['rama', 'Rama']],
    lesson: { kind: 'reading', text: 'Before the battle, before even the drink of water, remember the divine.', basis: '<i>"I have not yet had the sight of Shiva."</i> (v. 20)' },
  },
  {
    id: 'jl-grishneshwar', name: 'Grishneshwar', deva: 'घृष्णेश्वर', place: 'Verul, near Ellora (Maharashtra)', lat: 20.025, lon: 75.17, ref: 'Kotirudra · ch. 32 to 33', url: KR(226533),
    tale: ['Childless Sudeha had her husband marry her sister Ghushma. Ghushma made a hundred and one earthen images each day and cast them into a lake, and she bore a son. Jealous, Sudeha killed the boy and threw him into the lake.', 'Ghushma calmly kept worshipping, and her son rose from the water alive. She asked Shiva to spare her sister, and he stayed there as Ghushmesha.'],
    lesson: { kind: 'reading', text: 'Steady devotion outlasts cruelty, and then asks mercy for the cruel.', basis: 'Ghushma\'s only request was that her sister be spared (ch. 33).' },
  },
];

export const RATRI = {
  intro: 'The Purana calls Shivaratri the vow no other equals, and tells of a hunter who kept it without knowing. In each watch of the night, leaves and water fell on a linga he never saw.',
  watches: [
    { when: 'First watch · from dusk', title: 'The doe', text: 'The hunter Gurudruha had found no game, and his family was starving. At nightfall he climbed a bilva tree by a pond with a pot of water. A doe came to drink. As he took aim, leaves and water shook down onto a linga beneath the tree. She begged to go home first, and promised to return. He let her go.' },
    { when: 'Second watch · toward midnight', title: 'Her sister', text: 'Her sister came to drink. Again he took aim, again leaves and water fell on the linga, and again she asked to say goodbye to her family first. He let her go too, and stayed awake.' },
    { when: 'Third watch · after midnight', title: 'The stag', text: 'A stag came, searching for the two does. Leaves and water fell a third time. The stag swore he would come back. The hunter had not slept a wink.' },
    { when: 'Fourth watch · before dawn', title: 'The promise kept', text: 'At dawn the whole family came back with their fawns, to keep their word. Ashamed of his own life, he let them all go. Shiva appeared, named him Guha, and granted him union with himself.' },
  ],
  foot: `Kotirudra Samhita, ch. 40. The Purana's own lesson: <i>"Even after performing this rite in utter ignorance he attained Sayujya."</i> (v. 97) The linga is said to stand on Mount Abu as Vyadheshvara, Lord of the Hunter. · <a href="${WL}226541.html" target="_blank" rel="noopener">Read the chapter ↗</a>`,
};

export const SOURCES = 'Retold from the Shiva Purana in J. L. Shastri\'s English translation (Motilal Banarsidass, 1950), read chapter by chapter on <a href="https://www.wisdomlib.org/hinduism/book/shiva-purana-english" target="_blank" rel="noopener">wisdomlib.org</a>. References give samhita, section, chapter and verse. Quotations are Shastri\'s, with diacritics simplified. Lessons marked "a reading of the story" are interpretation; the others are stated in the text. Where a temple\'s location is disputed, its card says so.';
