import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {Text} from 'react-native';
import InicioScreen from '../screens/InicioScreen';
import PerfilScreen from '../screens/PerfilScreen';
import ConversarScreen from '../screens/ConversarScreen';
import MatchsScreen from '../screens/MatchsScreen';
import PlanosScreen from '../screens/PlanosScreen';
import ConfigScreen from '../screens/ConfigScreen';
import WelcomeScreen from '../../Pages/Welcome';
import OnboardingScreen from '../../Pages/Onboarding';
import HomeScreen from '../../Pages/Home';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Tabs(){
  return (
    <Tab.Navigator 
      screenOptions={{
        headerTitleAlign:'center', 
        tabBarActiveTintColor:'#e91e63', 
        tabBarInactiveTintColor:'#8e8e93',
        tabBarLabelStyle:{fontSize:11, fontWeight:'600'},
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: '#e0e0e0',
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarIconStyle: {
          marginTop: 2,
        }
      }}
    >
      <Tab.Screen 
        name="Início" 
        component={InicioScreen}
        options={{
          tabBarIcon: ({color, size}) => (
            <Text style={{fontSize: 24, color}}>🏠</Text>
          ),
        }}
      />
      <Tab.Screen 
        name="Perfil" 
        component={PerfilScreen}
        options={{
          tabBarIcon: ({color, size}) => (
            <Text style={{fontSize: 24, color}}>👤</Text>
          ),
        }}
      />
      <Tab.Screen 
        name="Conversar" 
        component={ConversarScreen}
        options={{
          tabBarIcon: ({color, size}) => (
            <Text style={{fontSize: 24, color}}>💬</Text>
          ),
        }}
      />
      <Tab.Screen 
        name="Matchs" 
        component={MatchsScreen}
        options={{
          tabBarIcon: ({color, size}) => (
            <Text style={{fontSize: 24, color}}>💕</Text>
          ),
        }}
      />
      <Tab.Screen 
        name="Planos" 
        component={PlanosScreen}
        options={{
          tabBarIcon: ({color, size}) => (
            <Text style={{fontSize: 24, color}}>💎</Text>
          ),
        }}
      />
      <Tab.Screen 
        name="Configurações" 
        component={ConfigScreen}
        options={{
          tabBarIcon: ({color, size}) => (
            <Text style={{fontSize: 24, color}}>⚙️</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function RootNavigator(){
  return (
    <Stack.Navigator initialRouteName="Welcome">
      {/* Tela de Welcome primeiro */}
      <Stack.Screen name="Welcome" component={WelcomeScreen} options={{headerShown:false}}/>
      {/* Tela de Onboarding */}
      <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{headerShown:false}}/>
      {/* Tela Main (Home individual) */}
      <Stack.Screen name="Main" component={HomeScreen} options={{headerShown:false}}/>
      {/* Depois as tabs principais */}
      <Stack.Screen name="ConectLove" component={Tabs} options={{headerShown:false}}/>
    </Stack.Navigator>
  );
}
