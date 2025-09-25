import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
  ActivityIndicator,
  Dimensions,
  Animated,
  PanResponder,
  Easing,
  Alert,
  AccessibilityInfo,
  ImageStyle,
} from 'react-native';
import { LikeEntity, MatchEntity, UserEntity, Profile } from '../Entities';
import { apiService } from '../src/services/api';

const { width, height } = Dimensions.get('window');
const CARD_WIDTH = Math.min(width * 0.92, 420);
const CARD_HEIGHT = Math.min(height * 0.74, 680);

const LIKE_LIMITS = {
  Free: { Masculino: 20, Feminino: 40, Outro: 30 },
  Premium: 100,
  Diamante: 500,
} as const;

// Gêneros compatíveis com a interface Profile
const GENDERS = ['Feminino', 'Masculino', 'Outro'] as const;
type Gender = typeof GENDERS[number];

interface HomePageProps {
  navigation?: any;
  route?: { params?: { currentUser ?: any; profile?: Profile; seeking?: ('Masculino' | 'Feminino' | 'Ambos')[] } };
}

/** ---------- Função para fotos de modelos reais ---------- */
const getRandomModelPhoto = (): string => {
  const modelPhotos = [
    // Mulheres
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3',
    'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3',
    'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3',
    'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3',
    'https://images.unsplash.com/photo-1488161628813-04466f872be2?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3',
    // Homens
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3',
  ];
  return modelPhotos[Math.floor(Math.random() * modelPhotos.length)];
};

/** ---------- Mock de perfis (melhorado com mais gêneros para inclusão) ---------- */
const generateMockProfiles = (): Profile[] => {
  const profiles: Profile[] = [];
  const names: Record<Gender, string[]> = {
    Feminino: ['Ana', 'Maria', 'Sofia', 'Julia', 'Camila', 'Beatriz', 'Larissa', 'Fernanda', 'Gabriela', 'Isabella'],
    Masculino: ['Carlos', 'João', 'Pedro', 'Lucas', 'Mateus', 'Rafael', 'Diego', 'Bruno', 'Felipe', 'Thiago'],
    Outro: ['Alex', 'Jordan', 'Taylor', 'Casey', 'Riley', 'Morgan', 'Quinn', 'Avery', 'Jamie', 'Cameron'],
  };
  const bios = [
    'Apaixonado(a) por viagens e boa comida. Buscando conexões reais.',
    'Amante de livros e café. Vamos conversar sobre o universo?',
    'Aventureiro(a) e fã de esportes. Procuro alguém para compartilhar risadas.',
    'Artista de coração. Música e criatividade são minha vibe.',
    'Gamer e cinéfilo(a). Match perfeito para maratonas noturnas.',
  ];
  const interestsBase = ['Viagem', 'Cozinhar', 'Filmes', 'Pets', 'Música', 'Livros', 'Esportes', 'Arte', 'Games'];
  const timestamp = Date.now();

  for (let i = 1; i <= 50; i++) {
    const gender = GENDERS[Math.floor(Math.random() * GENDERS.length)] as Gender;
    const nameList = names[gender];
    const name = nameList[Math.floor(Math.random() * nameList.length)];

    // Seeking compatível com interface Profile
    const seekingOptions: ('Masculino' | 'Feminino' | 'Ambos')[] = ['Masculino', 'Feminino', 'Ambos'];
    const seeking = seekingOptions[Math.floor(Math.random() * seekingOptions.length)];

    profiles.push({
      id: `mock_${timestamp}_${i}`,
      name: `${name} ${i}`,
      age: 18 + Math.floor(Math.random() * 25), // Idade mais realista (18-42)
      bio: `${bios[Math.floor(Math.random() * bios.length)]} #${i}`,
      photos: [getRandomModelPhoto()],
      interests: interestsBase.sort(() => 0.5 - Math.random()).slice(0, 2 + Math.floor(Math.random() * 3)),
      gender,
      seeking: seeking,
      location_mock: `${Math.floor(Math.random() * 50) + 1} km de distância`,
      is_verified: Math.random() > 0.7, // Maior chance de verificado
      user_email: `user${timestamp}_${i}@example.com`,
    });
  }
  return profiles;
};

/** ---------- Card com swipe real (deck) ---------- */
const SWIPE_THRESHOLD = width * 0.25;
const ROTATION = 12; // graus

export default function HomePage({ route }: HomePageProps) {
  const { currentUser , profile } = route?.params || {};
  // Preferências de busca: assumido como array de gêneros selecionados pelo usuário
  // Pode vir de params ou ser gerenciado em estado global (ex: Redux/Context)
  const userSeeking = useMemo(() => 
    route?.params?.seeking || currentUser ?.seeking || ['Feminino', 'Masculino'] as ('Masculino' | 'Feminino' | 'Ambos')[],
    [route?.params?.seeking, currentUser ?.seeking]
  );
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [index, setIndex] = useState(0); // topo do deck
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState<'like' | 'pass' | 'super-like' | 'match' | 'limit' | null>(null);
  const [likesLeft, setLikesLeft] = useState(0);
  const [showUpsell, setShowUpsell] = useState(false);
  const [isApiConnected, setIsApiConnected] = useState(false);

  // Animations
  const position = useRef(new Animated.ValueXY()).current;
  const nextCardScale = useRef(new Animated.Value(0.86)).current;
  const nextCardOpacity = useRef(new Animated.Value(0.85)).current;
  const feedbackOpacity = useRef(new Animated.Value(0)).current;

  // PanResponder para swipe
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        position.setValue({ x: gesture.dx, y: gesture.dy });
      },
      onPanResponderRelease: (_, gesture) => {
        const { dx } = gesture;
        if (dx > SWIPE_THRESHOLD) {
          forceSwipe('right');
        } else if (dx < -SWIPE_THRESHOLD) {
          forceSwipe('left');
        } else {
          resetPosition();
        }
      },
    })
  ).current;

  const rotate = position.x.interpolate({
    inputRange: [-width, 0, width],
    outputRange: [`-${ROTATION}deg`, '0deg', `${ROTATION}deg`],
    extrapolate: 'clamp',
  });

  const likeOpacity = position.x.interpolate({
    inputRange: [0, SWIPE_THRESHOLD],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const passOpacity = position.x.interpolate({
    inputRange: [-SWIPE_THRESHOLD, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const topCardStyle = {
    transform: [...position.getTranslateTransform(), { rotate }],
  };

  /** --------- Helpers --------- */
  const calcLikesLeft = useCallback(
    (user: any) => {
      const today = new Date().toISOString().split('T')[0];
      let userLikes = user?.likes_today || 0;
      if (user?.last_like_date !== today) userLikes = 0;

      const plan = (user?.plan || 'Free') as keyof typeof LIKE_LIMITS;
      const planLimits = LIKE_LIMITS[plan];

      // Limite por gênero do USUÁRIO (agora com mais gêneros)
      const userGender = user?.gender || 'Outro';
      const maxLikes = typeof planLimits === 'number' ? planLimits : (planLimits as any)[userGender] ?? 20;

      return { today, maxLikes, userLikes, left: Math.max(0, maxLikes - userLikes) };
    },
    []
  );

  const preloadNextImage = useCallback(
    (idx: number, list: Profile[]) => {
      const next = list[idx + 1];
      if (next?.photos?.[0]) {
        Image.prefetch(next.photos[0]).catch(() => {});
      }
    },
    []
  );

  // Verificar conexão com API
  const checkApiConnection = useCallback(async () => {
    try {
      const healthResponse = await apiService.checkDatabaseHealth();
      setIsApiConnected(healthResponse.ok);
      
      if (healthResponse.ok) {
        console.log('✅ API conectada:', healthResponse.data);
      } else {
        console.warn('⚠️ API desconectada:', healthResponse.error);
      }
    } catch (error) {
      console.warn('⚠️ Erro ao verificar API:', error);
      setIsApiConnected(false);
    }
  }, []);

  const fetchProfiles = useCallback(async () => {
    setIsLoading(true);
    try {
      // Verificar conexão com API
      await checkApiConnection();

      // Reset likes se virou o dia
      const { today, left } = calcLikesLeft(currentUser );
      if (currentUser ?.last_like_date !== today) {
        await UserEntity.updateMyUserData({ likes_today: 0, last_like_date: today });
      }
      setLikesLeft(left);

      // Tentar buscar perfis da API primeiro
      if (isApiConnected && currentUser ?.id) {
        apiService.setUserId(currentUser.id);
        const apiResponse = await apiService.getProfiles({
          gender: userSeeking.includes('Ambos') ? undefined : userSeeking[0],
          limit: 20
        });

        if (apiResponse.ok && apiResponse.data) {
          // Converter dados da API para formato local
          const apiProfiles: Profile[] = apiResponse.data.map((p: any) => ({
            id: p.id.toString(),
            name: p.name,
            age: p.age,
            bio: p.bio || 'Sem descrição',
            photos: Array.isArray(p.photos) ? p.photos : [p.photos || `https://i.pravatar.cc/400?u=${p.id}`],
            interests: Array.isArray(p.interests) ? p.interests : [],
            gender: p.gender,
            seeking: Array.isArray(p.seeking) ? p.seeking : ['Masculino', 'Feminino'],
            location_mock: p.location || 'Localização não informada',
            is_verified: p.is_verified || false,
            user_email: p.email || `user${p.id}@example.com`,
          }));

          setProfiles(apiProfiles);
          setIndex(0);
          preloadNextImage(0, apiProfiles);
          return;
        }
      }

      // Fallback para mock se API não estiver disponível
      const mock = generateMockProfiles();
      const filteredByEmail = mock.filter((p) => p.user_email !== currentUser ?.email);
      const filteredBySeeking = filteredByEmail.filter((p) => {
        if (userSeeking.includes('Ambos')) return true;
        return userSeeking.includes(p.gender as any);
      });
      setProfiles(filteredBySeeking);
      setIndex(0);
      preloadNextImage(0, filteredBySeeking);

    } catch (e) {
      console.warn('Erro ao buscar perfis:', e);
      // Fallback para mock em caso de erro
      const mock = generateMockProfiles();
      const filteredBySeeking = mock.filter((p) => {
        if (userSeeking.includes('Ambos')) return true;
        return userSeeking.includes(p.gender as any);
      });
      setProfiles(filteredBySeeking);
      setIndex(0);
    } finally {
      setIsLoading(false);
    }
  }, [calcLikesLeft, currentUser , preloadNextImage, userSeeking, isApiConnected, checkApiConnection]);

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  useEffect(() => {
    if (feedback) {
      Animated.timing(feedbackOpacity, { toValue: 1, duration: 120, useNativeDriver: true }).start(() => {
        setTimeout(() => {
          Animated.timing(feedbackOpacity, { toValue: 0, duration: 160, useNativeDriver: true }).start();
        }, feedback === 'match' ? 1600 : 500);
      });
    }
  }, [feedback, feedbackOpacity]);

  /** --------- Swipe programático --------- */
  const forceSwipe = (direction: 'left' | 'right') => {
    const x = direction === 'right' ? width * 1.3 : -width * 1.3;
    Animated.timing(position, {
      toValue: { x, y: 0 },
      duration: 240,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(() => onSwipeComplete(direction));
  };

  const resetPosition = () => {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      friction: 7,
      useNativeDriver: true,
    }).start();
  };

  const advanceDeck = () => {
    position.setValue({ x: 0, y: 0 });
    setIndex((i) => {
      const next = i + 1;
      // Anima o cartão próximo
      nextCardScale.setValue(0.96);
      nextCardOpacity.setValue(0.85);
      Animated.parallel([
        Animated.spring(nextCardScale, { toValue: 1, useNativeDriver: true, friction: 7 }),
        Animated.timing(nextCardOpacity, { toValue: 1, duration: 180, useNativeDriver: true }),
      ]).start();
      return next;
    });
  };

  const onSwipeComplete = async (direction: 'left' | 'right') => {
    const current = profiles[index];
    if (!current) return;

    const type = direction === 'right' ? 'like' : 'pass';
    await handleSwipe(type, current);
    advanceDeck();
    preloadNextImage(index + 1, profiles);
  };

  /** --------- Lógica de like/match --------- */
  const handleSwipe = async (type: 'like' | 'pass' | 'super-like', likedProfile: Profile) => {
    const user = currentUser ;
    if (!profile || (!canSpendLike(type, user) && type !== 'pass')) {
      setFeedback('limit');
      setShowUpsell(true);
      AccessibilityInfo.announceForAccessibility?.('Seus likes de hoje acabaram.');
      return;
    }

    setFeedback(type);

    try {
      // Tentar usar API primeiro
      if (isApiConnected && user?.id) {
        apiService.setUserId(user.id);
        const apiResponse = await apiService.createLike({
          targetUserId: likedProfile.id,
          action: type === 'super-like' ? 'like' : type
        });

        if (apiResponse.ok && apiResponse.data) {
          const { matched, matchId } = apiResponse.data;
          
          if (type === 'like' || type === 'super-like') {
            const today = new Date().toISOString().split('T')[0];
            const updatedLikes = (user?.likes_today || 0) + 1;
            await UserEntity.updateMyUserData({ likes_today: updatedLikes, last_like_date: today });
            setLikesLeft((prev) => Math.max(0, prev - 1));
            
            if (matched) {
              setFeedback('match');
              // Opcional: navegar para chat se houver match
              if (matchId) {
                console.log('🎉 Match criado! ID:', matchId);
                // navigation.navigate('Chat', { matchId });
              }
            }
          }
          return;
        }
      }

      // Fallback para sistema local
      await LikeEntity.create({
        liker_profile_id: profile.id!,
        liked_profile_id: likedProfile.id!,
        type,
      });
      
      if (type === 'like' || type === 'super-like') {
        const today = new Date().toISOString().split('T')[0];
        const updatedLikes = (user?.likes_today || 0) + 1;
        await UserEntity.updateMyUserData({ likes_today: updatedLikes, last_like_date: today });
        setLikesLeft((prev) => Math.max(0, prev - 1));
        
        const theyLikedMe = await LikeEntity.filter({
          liker_profile_id: { eq: likedProfile.id },
          liked_profile_id: { eq: profile.id },
          type: { in: ['like', 'super-like'] },
        });

        if (theyLikedMe.length > 0) {
          setFeedback('match');
          await MatchEntity.create({ profile1_id: profile.id!, profile2_id: likedProfile.id! });
        }
      }
    } catch (error) {
      // Evita travar UI
      if (__DEV__) console.warn('Erro em handleSwipe:', error);
    }
  };

  const canSpendLike = (type: 'like' | 'pass' | 'super-like', _user: any) => {
    if (type === 'pass') return true;
    return likesLeft > 0;
  };

  /** --------- UI Auxiliares --------- */
  const activeProfile = profiles[index];
  const nextProfile = profiles[index + 1];

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <TopBar onSettings={() => Alert.alert('Configurações', `Preferências atuais: ${userSeeking.join(', ')}\nAjuste em Perfil > Preferências.`)} />
        <View style={styles.loadingWrap}>
          <View style={styles.skeletonCard} />
          <Text style={styles.loadingText}>Carregando perfis compatíveis...</Text>
          <ActivityIndicator size="large" color="#EC4899" />
        </View>
      </SafeAreaView>
    );
  }

  if (!activeProfile) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <TopBar onSettings={() => Alert.alert('Configurações', `Preferências atuais: ${userSeeking.join(', ')}\nAjuste em Perfil > Preferências.`)} />
        <EmptyState onReload={fetchProfiles} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <TopBar onSettings={() => Alert.alert('Configurações', `Preferências atuais: ${userSeeking.join(', ')}\nAjuste em Perfil > Preferências.`)} />
      <View style={styles.content}>
        {/* Indicador de preferências e status da API */}
        <View style={styles.preferencesIndicator}>
          <Text style={styles.preferencesText}>Mostrando: {userSeeking.join(', ')}</Text>
          <Text style={styles.testText}>🧪 TESTE: Layout atualizado!</Text>
          <View style={styles.statusIndicator}>
            <View style={[styles.statusDot, { backgroundColor: isApiConnected ? '#4CAF50' : '#F44336' }]} />
            <Text style={styles.statusText}>
              {isApiConnected ? '🟢 Online' : '🔴 Offline'}
            </Text>
          </View>
        </View>

        {/* Próximo cartão (abaixo, com scale/opacity) */}
        {nextProfile && (
          <Animated.View
            style={[
              styles.card,
              styles.cardShadow,
              { transform: [{ scale: nextCardScale }], opacity: nextCardOpacity },
            ]}
            accessible
            accessibilityLabel={`Próximo perfil: ${nextProfile.name}, ${nextProfile.gender}`}
          >
            <CardImage uri={nextProfile.photos?.[0]} />
            <CardBottom profile={nextProfile} />
          </Animated.View>
        )}

        {/* Cartão ativo com gesto */}
        <Animated.View
          {...panResponder.panHandlers}
          style={[styles.card, styles.cardShadow, topCardStyle]}
          accessibilityHint="Arraste para a direita para curtir, para a esquerda para passar"
          accessible
          accessibilityLabel={`Perfil: ${activeProfile.name}, ${activeProfile.gender}`}
        >
          <CardImage uri={activeProfile.photos?.[0]} />

          {/* Ribbons LIKE / PASS durante o gesto */}
          <Animated.View style={[styles.ribbon, styles.ribbonLike, { opacity: likeOpacity }]}>
            <Text style={styles.ribbonText}>LIKE</Text>
          </Animated.View>
          <Animated.View style={[styles.ribbon, styles.ribbonPass, { opacity: passOpacity }]}>
            <Text style={styles.ribbonText}>PASS</Text>
          </Animated.View>

          <CardBottom profile={activeProfile} />
        </Animated.View>

        {/* Overlay de feedback rápido */}
        {feedback && (
          <Animated.View style={[styles.feedbackOverlay, { opacity: feedbackOpacity }]}>
            <Feedback type={feedback} />
          </Animated.View>
        )}

        {/* Rodapé com ações */}
        <FooterActions
          likesLeft={likesLeft}
          canBoost={currentUser ?.plan === 'Diamante'}
          canRewind={currentUser ?.plan !== 'Free'}
          onPass={() => forceSwipe('left')}
          onLike={() => forceSwipe('right')}
          onSuperLike={async () => {
            if (!canSpendLike('super-like', currentUser )) {
              setFeedback('limit');
              setShowUpsell(true);
              return;
            }
            setFeedback('super-like');
            await handleSwipe('super-like', activeProfile);
            advanceDeck();
          }}
          onRewind={() => Alert.alert('Rewind', 'Função disponível para Premium.')}
          onBoost={() => Alert.alert('Boost', 'Função disponível para Diamante.')}
        />

        {/* Upsell quando acabar likes */}
        {showUpsell && (
          <UpsellBanner
            onClose={() => setShowUpsell(false)}
            onUpgrade={() => Alert.alert('Upgrade', 'Direcione para tela de planos.')}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

/** ---------- Subcomponentes UI ---------- */

function TopBar({ onSettings }: { onSettings?: () => void }) {
  return (
    <View style={styles.topBar}>
      <Text style={styles.brandHeart}>♥</Text>
      <Text style={styles.brand}>ConectLove</Text>
      <TouchableOpacity onPress={onSettings} style={styles.settingsBtn}>
        <Text style={styles.settingsIcon}>⚙️</Text>
      </TouchableOpacity>
    </View>
  );
}

function CardImage({ uri }: { uri?: string }) {
  const [loading, setLoading] = useState(true);
  return (
    <View style={styles.cardImageWrap}>
      {!!uri && (
        <Image
          source={{ uri }}
          style={styles.cardImage as ImageStyle}
          onLoad={() => setLoading(false)}
          onError={() => setLoading(false)}
        />
      )}
      {loading && (
        <View style={styles.imageLoading}>
          <ActivityIndicator size="small" color="#EC4899" />
        </View>
      )}
    </View>
  );
}

function EmptyState({ onReload }: { onReload: () => void }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>Nenhum perfil encontrado</Text>
      <Text style={styles.emptySubtitle}>Tente ajustar suas preferências ou recarregar</Text>
      <TouchableOpacity style={styles.reloadButton} onPress={onReload}>
        <Text style={styles.reloadButtonText}>Recarregar</Text>
      </TouchableOpacity>
    </View>
  );
}

function CardBottom({ profile }: { profile: Profile }) {
  return (
    <View style={styles.cardBottom}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardName}>{profile.name}</Text>
        <Text style={styles.cardAge}>{profile.age}</Text>
        {profile.is_verified && <Text style={styles.verifiedIcon}>✓</Text>}
      </View>
      <Text style={styles.cardBio} numberOfLines={2}>{profile.bio}</Text>
      <View style={styles.interestsContainer}>
        {profile.interests.slice(0, 3).map((interest, index) => (
          <View key={index} style={styles.interestTag}>
            <Text style={styles.interestText}>{interest}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.locationText}>{profile.location_mock}</Text>
    </View>
  );
}

function Feedback({ type }: { type: 'like' | 'pass' | 'super-like' | 'match' | 'limit' }) {
  const getFeedbackConfig = () => {
    switch (type) {
      case 'like':
        return { text: 'LIKE!', color: '#4CAF50', icon: '❤️' };
      case 'pass':
        return { text: 'PASS', color: '#F44336', icon: '👎' };
      case 'super-like':
        return { text: 'SUPER LIKE!', color: '#2196F3', icon: '⭐' };
      case 'match':
        return { text: 'MATCH!', color: '#EC4899', icon: '🎉' };
      case 'limit':
        return { text: 'LIMITE ATINGIDO', color: '#FF9800', icon: '⚠️' };
      default:
        return { text: '', color: '#000', icon: '' };
    }
  };

  const config = getFeedbackConfig();
  
  return (
    <View style={[styles.feedbackContainer, { backgroundColor: config.color }]}>
      <Text style={styles.feedbackIcon}>{config.icon}</Text>
      <Text style={styles.feedbackText}>{config.text}</Text>
    </View>
  );
}

function FooterActions({ 
  likesLeft, 
  canBoost, 
  canRewind, 
  onPass, 
  onLike, 
  onSuperLike, 
  onRewind, 
  onBoost 
}: {
  likesLeft: number;
  canBoost: boolean;
  canRewind: boolean;
  onPass: () => void;
  onLike: () => void;
  onSuperLike: () => void;
  onRewind: () => void;
  onBoost: () => void;
}) {
  return (
    <View style={styles.footerActions}>
      <View style={styles.likesCounter}>
        <Text style={styles.likesCounterText}>{likesLeft} likes restantes</Text>
      </View>
      <View style={styles.actionButtons}>
        {/* Botão Pass (X) */}
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: '#8e8e93' }]} 
          onPress={onPass}
        >
          <Text style={[styles.actionButtonText, { color: '#fff', fontSize: 30 }]}>✕</Text>
        </TouchableOpacity>
        
        {/* Botão Super Like (⭐) */}
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: '#ff2d55', width: 72, height: 72, borderRadius: 36 }]} 
          onPress={onSuperLike}
        >
          <Text style={[styles.actionButtonText, { color: '#fff', fontSize: 26 }]}>⭐</Text>
        </TouchableOpacity>
        
        {/* Botão Like (❤️) */}
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: '#ff3b30' }]} 
          onPress={onLike}
        >
          <Text style={[styles.actionButtonText, { color: '#fff', fontSize: 30 }]}>❤️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function UpsellBanner({ onClose, onUpgrade }: { onClose: () => void; onUpgrade: () => void }) {
  return (
    <View style={styles.upsellBanner}>
      <Text style={styles.upsellTitle}>Acabaram seus likes!</Text>
      <Text style={styles.upsellSubtitle}>Upgrade para ver mais perfis</Text>
      <View style={styles.upsellButtons}>
        <TouchableOpacity style={styles.upsellButton} onPress={onUpgrade}>
          <Text style={styles.upsellButtonText}>Upgrade</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const BAR_H = 92; // Altura da barra de ações

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f8f6f8', // Mudança visível: fundo mais claro
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#fff',
  },
  brandHeart: {
    fontSize: 24,
    color: '#FF0000', // Mudança visível: cor vermelha
  },
  brand: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF0000', // Mudança visível: cor vermelha
  },
  settingsBtn: {
    padding: 8,
  },
  settingsIcon: {
    fontSize: 20,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: BAR_H + 12, // Espaço para a barra não cobrir o card
    marginLeft: '5%', // Compensar o deslocamento do card
  },
  preferencesIndicator: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  preferencesText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    color: '#666',
  },
  testText: {
    fontSize: 16,
    color: '#FF0000',
    fontWeight: 'bold',
    marginVertical: 8,
    textAlign: 'center',
  },
  loadingWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skeletonCard: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backgroundColor: '#f0f0f0',
    borderRadius: 18,
    marginBottom: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  card: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 18,
    backgroundColor: '#fff',
    overflow: 'hidden', // Importante para cortar a imagem
    left: '0%', // 5% mais à direita
  },
  cardShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  cardImageWrap: {
    height: CARD_HEIGHT * 0.72, // 72% da altura do card
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover', // Importante para centralizar e cortar
  } as ImageStyle,
  imageLoading: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -10 }, { translateY: -10 }],
  },
  cardBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.35)', // Fundo mais sutil
    padding: 14,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    marginRight: 8,
  },
  cardAge: {
    fontSize: 20,
    color: '#fff',
    marginRight: 8,
  },
  verifiedIcon: {
    fontSize: 16,
    color: '#4CAF50',
  },
  cardBio: {
    fontSize: 14,
    color: '#fff',
    marginBottom: 6,
    lineHeight: 20,
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  interestTag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 2,
  },
  interestText: {
    fontSize: 11,
    color: '#fff',
  },
  locationText: {
    fontSize: 12,
    color: '#eee',
  },
  ribbon: {
    position: 'absolute',
    top: 50,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    transform: [{ rotate: '-15deg' }],
  },
  ribbonLike: {
    backgroundColor: '#4CAF50',
    right: 20,
  },
  ribbonPass: {
    backgroundColor: '#F44336',
    left: 20,
  },
  ribbonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  feedbackOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -75 }, { translateY: -25 }],
    zIndex: 1000,
  },
  feedbackContainer: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
  },
  feedbackIcon: {
    fontSize: 24,
    marginBottom: 5,
  },
  feedbackText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  footerActions: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 18,
    height: BAR_H,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    zIndex: 10,
    elevation: 10,
    pointerEvents: 'box-none', // Permite toque nos botões
  },
  likesCounter: {
    position: 'absolute',
    top: -30,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  likesCounterText: {
    fontSize: 14,
    color: '#666',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    width: '100%',
    alignItems: 'center',
  },
  actionButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  actionButtonText: {
    fontSize: 24,
  },
  disabledButton: {
    opacity: 0.3,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  reloadButton: {
    backgroundColor: '#EC4899',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  reloadButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  upsellBanner: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#EC4899',
    padding: 20,
    alignItems: 'center',
  },
  upsellTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  upsellSubtitle: {
    fontSize: 14,
    color: '#fff',
    marginBottom: 15,
  },
  upsellButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  upsellButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 15,
  },
  upsellButtonText: {
    color: '#EC4899',
    fontSize: 14,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 10,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
  },
});