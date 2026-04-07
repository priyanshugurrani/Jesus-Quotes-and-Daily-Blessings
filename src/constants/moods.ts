import { MoodConfig } from '../types';

export const MOODS: MoodConfig[] = [
  {
    mood: 'Happy',
    icon: '😊',
    color: 'bg-yellow-100 text-yellow-800',
    messages: [
      "Rejoice in the Lord always; again I will say, rejoice.",
      "Your joy is a gift from above. Keep shining!",
      "A joyful heart is good medicine."
    ]
  },
  {
    mood: 'Sad',
    icon: '😢',
    color: 'bg-blue-100 text-blue-800',
    messages: [
      "My child, I am with you even in your pain.",
      "Blessed are those who mourn, for they shall be comforted.",
      "I have heard your prayer and seen your tears; I will heal you."
    ]
  },
  {
    mood: 'Stressed',
    icon: '😫',
    color: 'bg-orange-100 text-orange-800',
    messages: [
      "Come to me, all who labor and are heavy laden, and I will give you rest.",
      "Do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God.",
      "Peace I leave with you; my peace I give to you."
    ]
  },
  {
    mood: 'Thankful',
    icon: '🙏',
    color: 'bg-green-100 text-green-800',
    messages: [
      "Give thanks in all circumstances; for this is the will of God in Christ Jesus for you.",
      "Enter his gates with thanksgiving, and his courts with praise!",
      "Oh give thanks to the Lord, for he is good, for his steadfast love endures forever!"
    ]
  },
  {
    mood: 'Confused',
    icon: '🤔',
    color: 'bg-purple-100 text-purple-800',
    messages: [
      "Trust in the Lord with all your heart, and do not lean on your own understanding.",
      "I will instruct you and teach you in the way you should go; I will counsel you with my eye upon you.",
      "For God is not a God of confusion but of peace."
    ]
  }
];
