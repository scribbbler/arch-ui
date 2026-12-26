import { type Message, useThread } from '../travel/useThread';

const noor: Message[] = [
  { id: 1, text: 'Hi Noor, I’m glad you’re coming. Which train do you take?', time: 'Yesterday, 18:20' },
  { id: 2, from: 'Noor Vey', text: 'The one that gets in at 15:22. Is there a shop on the way?', time: 'Yesterday, 18:42' },
  { id: 3, text: 'Yes, the village shop is open until 18:00. The bakery sells out by noon, though.', time: 'Yesterday, 18:45' },
  { id: 4, text: 'The stove is laid. You only need a match.', time: '13:05' },
];
const priya: Message[] = [
  { id: 1, from: 'Priya Nair', text: 'Hello! We get in at 19:22. Is that too late to pick up the bikes?', time: '11:48' },
  { id: 2, from: 'Priya Nair', text: 'And is there a high chair? Our son is one.', time: '11:49' },
];
const jonah: Message[] = [
  { id: 1, from: 'Jonah Pell', text: 'Can I bring my dog? She is small and sleeps a lot.', time: 'Monday, 09:10' },
  { id: 2, text: 'She is welcome. There is a blanket for her under the stairs.', time: 'Monday, 09:32' },
  { id: 3, from: 'Jonah Pell', text: 'She says thank you.', time: 'Monday, 09:35' },
];

/** Three conversations of the host. */
export function useInbox() {
  return [
    { id: 'priya', name: 'Priya Nair', ...useThread(priya, 'Priya Nair', ['Perfect, thank you!', 'See you tonight.']) },
    { id: 'noor', name: 'Noor Vey', ...useThread(noor, 'Noor Vey', ['Thank you! The train is on time.', 'We’re almost there.']) },
    { id: 'jonah', name: 'Jonah Pell', ...useThread(jonah, 'Jonah Pell', ['Great, see you later.']) },
  ];
}

export type Conversation = ReturnType<typeof useInbox>[number];
