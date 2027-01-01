export type VideoTopic = 'hygiene' | 'technique' | 'drawing' | 'apprenticeship' | 'aftercare' | 'newyou';
export type Video = { id: string; title: string; creator: string; url: string; topic: VideoTopic; why: string };
export const VIDEO_TOPICS: Record<VideoTopic, string> = {
  newyou: 'New You', hygiene: 'Hygiene', technique: 'Technique', drawing: 'Drawing', apprenticeship: 'Apprenticeship', aftercare: 'Aftercare',
};
const y = (v: string) => `https://www.youtube.com/watch?v=${v}`;
/** Third-party videos. Titles and creators were confirmed against YouTube on 2027-01-01. They open on YouTube. */
export const STARTER_VIDEOS: Video[] = [
  { id: 'v1', title: 'Tattoos: How to care for tattooed skin', creator: 'American Academy of Dermatology', url: y('zoJOmO9CS10'), topic: 'aftercare', why: 'Dermatologist guidance you can send to any client.' },
  { id: 'v2', title: 'How to safely put on and take off gloves', creator: 'UT Physicians', url: y('xy9xxpscSQw'), topic: 'hygiene', why: 'Glove changes are where most cross-contamination starts.' },
  { id: 'v3', title: 'Proper Handwashing and Proper Glove Removal - New 2020 CDC and OSHA Guidelines', creator: 'CPR Certification Institute', url: y('QmTk8Qibt90'), topic: 'hygiene', why: 'A refresher. It does not replace your bloodborne pathogen course.' },
  { id: 'v4', title: 'Cross Contamination UV test 2018', creator: 'Tattoo Shop Talk', url: y('niFG64uOMqg'), topic: 'hygiene', why: 'A UV test that makes invisible transfer visible.' },
  { id: 'v5', title: 'Apprenticeship 101 - How to Build a Tattoo Apprentice Portfolio', creator: 'Yōkai Moose', url: y('LvxS88zFpRs'), topic: 'apprenticeship', why: 'Watch before you approach a mentor.' },
  { id: 'v6', title: 'How to Get a Tattoo Apprenticeship: Portfolio, Mentor & First Year (Part 2)', creator: 'Ben Shaw', url: y('q1vSMEVmG8Y'), topic: 'apprenticeship', why: 'What the first year tends to look like.' },
  { id: 'v7', title: 'Learn to Draw 6 Traditional Tattoo Designs with Me | Watch & Draw Along', creator: 'thebrokenpuppet', url: y('DmIxGtH2jPQ'), topic: 'drawing', why: 'Draw along. Finished flash pages build a portfolio.' },
  { id: 'v8', title: 'How to Draw Tattoo Flash by Vault Editions', creator: 'Vault Editions', url: y('mnoqUNa6RQ4'), topic: 'drawing', why: 'Construction and clean linework for flash.' },
  { id: 'v9', title: 'Lining Guide for Beginners - How To Tattoo Solid Lines', creator: 'Fani Meherzi Tattoo', url: y('4A5hYRK81u4'), topic: 'technique', why: 'Practice skin first. Take questions to your supervisor.' },
  { id: 'v10', title: 'Tattooing For Beginners: Tattoo Machine Needle and Tube - How To Tutorial', creator: 'Andrew Stortz', url: y('kF8nfk8b7qI'), topic: 'technique', why: 'How the machine, needle and tube fit together.' },
];
