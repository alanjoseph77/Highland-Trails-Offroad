import React from 'react';
import {Image, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {missions} from './missions';

const background = require('../assets/loading-highlands.jpg');

export default function MissionsScreen({onPlay, onBack}) {
  return <View style={styles.root}>
    <Image source={background} resizeMode="cover" style={styles.image}/>
    <View style={styles.shade}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.back} hitSlop={10}><Text style={styles.backText}>‹ BACK</Text></Pressable>
        <View style={styles.titles}>
          <Text style={styles.title}>MISSIONS</Text>
          <Text style={styles.subtitle}>HIGHLAND TRAILS · OFF-ROAD CHALLENGES</Text>
        </View>
        <View style={styles.back}/>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {missions.filter(mission => !mission.world).map(mission => {
          const playable = !!mission.build;
          return <View key={mission.id} style={[styles.card, !playable && styles.cardSoon]}>
            <View style={styles.cardTop}>
              <Text style={styles.number}>{mission.number}</Text>
              <Text style={[styles.badge, playable ? styles.badgeReady : styles.badgeSoon]}>{playable ? mission.difficulty.toUpperCase() : 'COMING SOON'}</Text>
            </View>
            <Text style={styles.cardTitle}>{mission.title}</Text>
            <Text style={styles.blurb}>{mission.blurb}</Text>
            <View style={styles.tags}>{mission.tags.map(tag => <Text key={tag} style={styles.tag}>{tag}</Text>)}</View>
            {playable
              ? <Pressable style={styles.play} onPress={() => onPlay(mission.id)}><Text style={styles.playText}>PLAY ›</Text></Pressable>
              : <View style={styles.locked}><Text style={styles.lockedText}>COMING SOON</Text></View>}
          </View>;
        })}
      </ScrollView>
    </View>
  </View>;
}

const gold = '#f0be72';
const styles = StyleSheet.create({
  root: {...StyleSheet.absoluteFillObject, backgroundColor: '#061218'},
  image: {...StyleSheet.absoluteFillObject, width: '100%', height: '100%'},
  shade: {...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(6, 18, 24, 0.72)', paddingVertical: 16},
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 10},
  back: {width: 80},
  backText: {color: gold, fontSize: 14, fontWeight: '800', letterSpacing: 1},
  titles: {alignItems: 'center'},
  title: {color: '#fff2d9', fontSize: 26, fontWeight: '900', letterSpacing: 5},
  subtitle: {color: gold, fontSize: 10, letterSpacing: 3, marginTop: 2},
  row: {paddingHorizontal: 20, gap: 14, alignItems: 'stretch'},
  card: {width: 232, backgroundColor: 'rgba(24, 40, 32, 0.94)', borderColor: gold, borderWidth: 1, borderRadius: 12, padding: 14},
  cardSoon: {backgroundColor: 'rgba(18, 26, 24, 0.86)', borderColor: 'rgba(240, 190, 114, 0.35)'},
  cardTop: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  number: {color: gold, fontSize: 30, fontWeight: '900'},
  badge: {fontSize: 9, fontWeight: '900', letterSpacing: 1, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 4, overflow: 'hidden'},
  badgeReady: {color: '#142019', backgroundColor: gold},
  badgeSoon: {color: '#d7d2c4', backgroundColor: 'rgba(255,255,255,0.12)'},
  cardTitle: {color: '#fff', fontSize: 18, fontWeight: '800', marginTop: 4},
  blurb: {color: '#cbd5cc', fontSize: 12, lineHeight: 17, marginTop: 6, flexGrow: 1},
  tags: {flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10},
  tag: {color: '#e7d9b8', fontSize: 10, borderColor: 'rgba(240,190,114,0.45)', borderWidth: 1, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2},
  play: {marginTop: 12, backgroundColor: gold, borderRadius: 8, paddingVertical: 10, alignItems: 'center'},
  playText: {color: '#142019', fontSize: 15, fontWeight: '900', letterSpacing: 1},
  locked: {marginTop: 12, borderRadius: 8, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)'},
  lockedText: {color: '#9aa79e', fontSize: 12, fontWeight: '800', letterSpacing: 1},
});
