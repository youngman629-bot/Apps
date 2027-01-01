import { useState } from 'react';
import { TIPS } from '../../content/craft';
import { VIDEO_TOPICS, type VideoTopic } from '../../content/videos';
import { listVideos } from '../../lib/api';
import { useLoad } from '../../lib/useLoad';
import { Chips, Empty, Icon, Loaded, open, Row, Screen, Small } from '../../ui';
type Part = 'tips' | 'videos' | 'tools'; type T = VideoTopic | 'all';
export default function Learn() {
  const [part, set] = useState<Part>('videos');
  return (
    <Screen>
      <Chips label="Section" value={part} onChange={set} options={[['videos', 'Videos'], ['tips', 'Tips and tricks'], ['tools', 'Tools']]} />
      {part === 'videos' && <Videos />}
      {part === 'tips' && <><Small>Studio notes from New You. Bring them to your mentor; technique is learned in person.</Small>{TIPS.map((t) => <Row key={t.id} title={t.title} sub={t.summary} href={`/tip/${t.id}`} />)}</>}
      {part === 'tools' && <>
        <Row icon="stopwatch-outline" title="Practice log" sub="Track hours and procedures toward the state minimum" href="/log" />
        <Row icon="calendar-outline" title="Affidavit deadline" sub="Count 10 business days from the day supervision starts" href="/deadline" />
        <Row icon="color-filter-outline" title="Needle decoder" sub="Turn 1207RL into plain English" href="/needles" />
        <Row icon="checkbox-outline" title="Studio self-check" sub="Monthly walk-through" href="/checklist/studio" />
        <Row icon="checkbox-outline" title="License application" sub="Everything to collect" href="/checklist/license" />
        <Row icon="checkbox-outline" title="Minor consent check" sub="For parents and artists together" href="/checklist/minor" />
      </>}
    </Screen>
  );
}
function Videos() {
  const [topic, set] = useState<T>('all'); const q = useLoad(listVideos, []);
  return <Loaded q={q}>{(all) => {
    const topics = (Object.keys(VIDEO_TOPICS) as VideoTopic[]).filter((t) => all.some((v) => v.topic === t));
    const show = all.filter((v) => topic === 'all' || v.topic === topic);
    return <><Chips label="Video topic" value={topic} onChange={set} options={[['all', 'All'], ...topics.map((t) => [t, VIDEO_TOPICS[t]] as [T, string])]} />
      <Small>Videos open on YouTube or Vimeo and belong to their creators.</Small>
      {show.length ? show.map((v) => <Row key={v.id} title={v.title} meta={v.creator} sub={v.why} icon="play-circle-outline" onPress={() => open(v.url)} right={<Icon name="open-outline" size={18} />} />) : <Empty title="No videos yet" body="Check back soon." />}</>;
  }}</Loaded>;
}
