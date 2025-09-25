export type Profile = { id:string; name:string; age:number; bio:string; distanceKm:number; photo:string; };

export const MOCK_PROFILES: Profile[] = [
  // Mulheres - Fotos de modelos reais
  { id:'1',  name:'Ana',    age:22, bio:'Trilhas + café. Bora aventura?', distanceKm:12, photo:'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'2',  name:'Bianca', age:25, bio:'Fotografia e beach tennis.', distanceKm:5, photo:'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'3',  name:'Lívia',  age:23, bio:'Coleciono cafés e pôr-do-sol.', distanceKm:11, photo:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'4',  name:'Sofia',  age:26, bio:'UX e mãe de plantas.', distanceKm:7, photo:'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'5',  name:'Carla',  age:30, bio:'Produtora de eventos.', distanceKm:15, photo:'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'6',  name:'Nina',   age:22, bio:'Gatos, livros e caminhadas.', distanceKm:4, photo:'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'7',  name:'Luisa',  age:24, bio:'Marketing e dança.', distanceKm:6, photo:'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'8',  name:'Paula',  age:28, bio:'Pilates e viagens curtas.', distanceKm:19, photo:'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'9',  name:'Camila', age:27, bio:'Pintura e museus.', distanceKm:16, photo:'https://images.unsplash.com/photo-1488161628813-04466f872be2?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'10', name:'Clara',  age:21, bio:'Biomed e dogs.', distanceKm:3, photo:'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  
  // Homens - Fotos de modelos reais
  { id:'11', name:'João',   age:24, bio:'Artista, música é minha vibe.', distanceKm:32, photo:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'12', name:'Marcos', age:27, bio:'Dev mobile e pizza aos sábados.', distanceKm:8, photo:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'13', name:'Rafa',   age:29, bio:'Cozinho bem e rio fácil.', distanceKm:18, photo:'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'14', name:'Lucas',  age:26, bio:'Personal trainer e natureza.', distanceKm:14, photo:'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'15', name:'Pedro',  age:28, bio:'Chef e vinho tinto.', distanceKm:9, photo:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'16', name:'Gabriel',age:25, bio:'Fotógrafo e aventuras.', distanceKm:22, photo:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'17', name:'Bruno',  age:30, bio:'Engenheiro e futebol.', distanceKm:13, photo:'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'18', name:'Diego',  age:23, bio:'Designer e skate.', distanceKm:17, photo:'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'19', name:'Thiago', age:25, bio:'Dados & café passado.', distanceKm:10, photo:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
  { id:'20', name:'Henrique',age:26,bio:'Jogos e culinária.', distanceKm:13, photo:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3' },
];

export const MOCK_CHATS = [
  {id:'c1', name:'Ana',    last:'Oi! Curti seu perfil 😊', time:'21:03'},
  {id:'c2', name:'Marcos', last:'Bora pizza sábado?',     time:'20:11'},
  {id:'c3', name:'Bianca', last:'Amei suas fotos!',       time:'18:47'},
  {id:'c4', name:'Lucas',  last:'Partiu praia domingo?',  time:'16:22'},
];

export const MOCK_MATCHS = [
  {id:'m1', name:'Ana',    photo:'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=600&auto=format&fit=crop&ixlib=rb-4.0.3'},
  {id:'m2', name:'Bianca', photo:'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600&auto=format&fit=crop&ixlib=rb-4.0.3'},
  {id:'m3', name:'Marcos', photo:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=600&auto=format&fit=crop&ixlib=rb-4.0.3'},
  {id:'m4', name:'Lucas',  photo:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop&ixlib=rb-4.0.3'},
];
