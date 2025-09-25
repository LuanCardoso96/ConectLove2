import React from 'react';
import {View, StyleSheet, ImageBackground, Text} from 'react-native';
import type {Profile} from '../shared/mock';

export default function ProfileCard({profile}:{profile:Profile}) {
  return (
    <View style={styles.card}>
      <ImageBackground
        source={{uri: profile.photo}}
        style={styles.image}
        imageStyle={styles.imageInner}
        resizeMode="cover"  // cobre e centraliza, cortando sobras
      >
        <View style={styles.footer}>
          <Text style={styles.name}>
            {profile.name} <Text style={styles.age}>{profile.age}</Text>
          </Text>
          <Text style={styles.bio} numberOfLines={2}>{profile.bio}</Text>
          <Text style={styles.dist}>{profile.distanceKm} km de distância</Text>
          {/* Texto de teste para confirmar mudanças */}
          <Text style={styles.testText}>🧪 TESTE: Card atualizado!</Text>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  card:{
    alignSelf:'center',
    width:'100%',
    maxWidth:720,
    aspectRatio:3/4,
    borderRadius:18, // Mudança: bordas mais suaves
    overflow:'hidden',
    backgroundColor:'#f3f4f6',
    shadowColor:'#000', 
    shadowOpacity:.12, 
    shadowRadius:12, 
    elevation:6,
  },
  image:{flex:1, justifyContent:'flex-end'},
  imageInner:{borderRadius:18}, // Mudança: bordas consistentes
  footer:{
    backgroundColor:'rgba(0,0,0,.45)', 
    padding:14, // Mudança: padding menor
  },
  name:{color:'#fff', fontSize:22, fontWeight:'800'}, // Mudança: fonte menor
  age:{color:'#fff', fontWeight:'600'},
  bio:{color:'#fff', marginTop:6, fontSize:14}, // Mudança: fonte menor
  dist:{color:'#e5e7eb', marginTop:6, fontSize:12},
  testText: {
    color: '#FF0000',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 8,
    textAlign: 'center',
  },
});
