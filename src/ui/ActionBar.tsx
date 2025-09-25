import React from 'react';
import {View, StyleSheet, TouchableOpacity, Text} from 'react-native';

type Props = {
  onNope: () => void;
  onRewind: () => void;
  onStar: () => void;
  onLike: () => void;
  onBoost: () => void;
};

export default function ActionBar({onNope, onRewind, onStar, onLike, onBoost}: Props) {
  const Btn = ({label, onPress, style, textStyle}:{label:string; onPress:()=>void; style?:any; textStyle?:any}) => (
    <TouchableOpacity onPress={onPress} style={[styles.btn, style]}>
      <Text style={[styles.btnText, textStyle]}>{label}</Text>
    </TouchableOpacity>
  );
  
  return (
    <View style={styles.wrap}>
      {/* Texto de teste para confirmar mudanças */}
      <Text style={styles.testText}>🧪 TESTE: Botões atualizados!</Text>
      
      <View style={styles.buttonsContainer}>
        <Btn 
          label="✕" 
          onPress={onNope} 
          style={styles.nopeBtn}
          textStyle={styles.nopeText}
        />
        <Btn 
          label="⭐" 
          onPress={onStar} 
          style={styles.starBtn}
          textStyle={styles.starText}
        />
        <Btn 
          label="❤️" 
          onPress={onLike} 
          style={styles.likeBtn}
          textStyle={styles.likeText}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap:{
    paddingVertical:16,
    alignItems: 'center',
    // Removido fundo para não interferir com cliques
  },
  testText: {
    color: '#FF0000',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  buttonsContainer: {
    flexDirection:'row',
    alignItems:'center',
    justifyContent:'space-evenly',
    width: '100%',
    paddingHorizontal: 20,
    marginLeft: '5%', // 5% mais à direita
  },
  btn:{
    width:64, 
    height:64, 
    borderRadius:32, 
    backgroundColor:'#fff',
    justifyContent:'center', 
    alignItems:'center',
    shadowColor:'#000', 
    shadowOpacity:.12, 
    shadowRadius:12, 
    elevation:6,
    zIndex: 1001,
  },
  btnText:{fontSize:26},
  
  // Estilos específicos para cada botão
  nopeBtn: {
    backgroundColor: '#8e8e93', // Cinza
    borderWidth: 2,
    borderColor: '#fff',
  },
  nopeText: {
    color: '#fff',
    fontSize: 30,
  },
  
  starBtn: {
    backgroundColor: '#ff2d55', // Rosa
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: '#fff',
  },
  starText: {
    color: '#fff',
    fontSize: 26,
  },
  
  likeBtn: {
    backgroundColor: '#ff3b30', // Vermelho
    borderWidth: 2,
    borderColor: '#fff',
  },
  likeText: {
    color: '#fff',
    fontSize: 30,
  },
});
