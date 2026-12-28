export interface Review {
  name: string;
  month: string;
  rating: number;
  text: string;
}

/** Made up, like everything else here. */
export const reviews: Record<string, Review[]> = {
  'signal-box': [
    {
      name: 'Greta',
      month: 'April 2027',
      rating: 5,
      text: 'We pulled every lever. Three minutes from the platform is no joke, we saw our train leave from bed.',
    },
    { name: 'Theo', month: 'March 2027', rating: 4, text: 'Bright from six in the morning. Lovely, but bring a sleeping mask.' },
  ],
  'orchard-cabin': [
    { name: 'Priya', month: 'October 2026', rating: 5, text: 'Apples for breakfast, lunch and dinner. The hill is short but steep with a heavy bag.' },
    { name: 'Bram', month: 'September 2026', rating: 4, text: 'No wifi, as promised. The children lasted a day and then forgot about it.' },
  ],
  'mill-loft': [
    { name: 'Elsie', month: 'April 2027', rating: 5, text: 'You fall asleep to water. The desk by the window is the best place I have worked this year.' },
    { name: 'Owen', month: 'February 2027', rating: 4, text: 'Warm and quiet at night. I am tall and hit my head twice.' },
  ],
  'old-carriage': [
    { name: 'Yara', month: 'April 2027', rating: 5, text: 'A bed on rails and sheep outside. Our daughter played conductor all weekend.' },
    { name: 'Felix', month: 'November 2026', rating: 4, text: 'It gets cold when the stove goes out, so keep some wood ready.' },
  ],
  boathouse: [
    {
      name: 'Signe',
      month: 'April 2027',
      rating: 5,
      text: 'We opened the big doors and did not close them until we left. The walk along the lake is a good start.',
    },
    { name: 'Kofi', month: 'March 2027', rating: 5, text: 'Flat path all the way, easy with a wheelchair. The door is wide enough too.' },
    { name: 'Lucia', month: 'January 2027', rating: 4, text: 'Fog on the water every morning. The boat needs two people to push it in.' },
  ],
  glasshouse: [
    { name: 'Hana', month: 'April 2027', rating: 5, text: 'Stars from bed. The blinds really do make it dark if you want to sleep in.' },
    { name: 'Rafi', month: 'August 2026', rating: 4, text: 'Hot in the afternoon in summer. Perfect by evening.' },
  ],
  'reed-barge': [
    { name: 'Ada', month: 'March 2027', rating: 5, text: 'A duck knocked on the window every day at seven. We miss her.' },
    { name: 'Mateo', month: 'October 2026', rating: 4, text: 'Small, so pack light. It hardly moves, even my stomach was fine.' },
  ],
  'lamp-cottage': [
    { name: 'Amara', month: 'April 2027', rating: 5, text: 'Worth both hills. We were six, and there was always a quiet corner.' },
    { name: 'Jonah', month: 'December 2026', rating: 5, text: 'We watched a storm from the sofa. The path is dark after five in winter, take a lamp.' },
  ],
  'quay-flat': [
    { name: 'Lin', month: 'March 2027', rating: 4, text: 'The boats do leave early. The bread next door makes up for it.' },
    { name: 'Casper', month: 'February 2027', rating: 4, text: 'Everything you need and nothing you don’t. The stairs are narrow.' },
  ],
};
