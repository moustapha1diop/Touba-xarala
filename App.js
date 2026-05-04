import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, 
  SafeAreaView, ScrollView, Alert, Linking, StatusBar
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import MapView, { Marker } from 'react-native-maps';
// Remplacement de expo-speech par expo-av pour ton fichier m4a
import { Audio } from 'expo-av';

// --- COULEURS ---
const DARK_GREEN = '#1B5E20'; 
const MEDICAL_BLUE = '#1A5276';

// --- DONNÉES (10 ÉTABLISSEMENTS) ---
const DATA_TOUBA = [
  { id: 'h1', name: 'Hôpital Matlaboul Fawzaini', type: 'hopital', neighborhood: 'Ndamatou', phone: '339731414', isGarde: true, dist: '1.2 km', lat: 14.8785, lng: -15.8920 },
  { id: 'h2', name: 'Hôpital Cheikh Ahmadoul Khadim', type: 'hopital', neighborhood: 'Gare Bou Mag', phone: '339448000', isGarde: true, dist: '2.5 km', lat: 14.8620, lng: -15.8750 },
  { id: 'h3', name: 'Hôpital Ndamatou', type: 'hopital', neighborhood: 'Ndamatou', phone: '339738282', isGarde: false, dist: '1.8 km', lat: 14.8810, lng: -15.8950 },
  { id: 'h4', name: 'Centre de Santé Darou Marnane', type: 'hopital', neighborhood: 'Darou Marnane', phone: '339730000', isGarde: true, dist: '3.5 km', lat: 14.8550, lng: -15.9100 },
  { id: 'h5', name: 'Poste de Santé Dianatoul', type: 'hopital', neighborhood: 'Dianatoul Mahwa', phone: '339731111', isGarde: false, dist: '4.2 km', lat: 14.8420, lng: -15.8850 },
  { id: 'p1', name: 'Pharmacie Mariama Fuzty', type: 'pharmacie', neighborhood: 'R30', phone: '339735500', isGarde: true, dist: '0.8 km', lat: 14.8700, lng: -15.8880 },
  { id: 'p2', name: 'Pharmacie Mame Aliou', type: 'pharmacie', neighborhood: 'Keur Baye Lahad', phone: '339730011', isGarde: false, dist: '3.1 km', lat: 14.8580, lng: -15.8650 },
  { id: 'p3', name: 'Pharmacie Touba Al Azhar', type: 'pharmacie', neighborhood: 'Darou Marnane', phone: '339730022', isGarde: true, dist: '4.0 km', lat: 14.8520, lng: -15.9150 },
  { id: 'p4', name: 'Pharmacie Serigne Falilou', type: 'pharmacie', neighborhood: 'Marché Ocass', phone: '339734455', isGarde: true, dist: '1.5 km', lat: 14.8650, lng: -15.8820 },
  { id: 'p5', name: 'Pharmacie Darou Mouhty', type: 'pharmacie', neighborhood: 'Darou Mouhty', phone: '339739988', isGarde: false, dist: '5.0 km', lat: 14.8900, lng: -15.9050 },
];

// --- ÉCRAN ACCUEIL ---
function HomeScreen({ route, navigation }) {
  const [filter, setFilter] = useState('Tout');
  const [search, setSearch] = useState('');
  const [onlyGarde, setOnlyGarde] = useState(false);
  const [sound, setSound] = useState();
  
  const activeAlert = route.params?.activeAlert;

  // Fonction pour lire TON fichier audio12.m4a
  async function parlerNomApp() {
    try {
      const { sound: newSound } = await Audio.Sound.createAsync(
        require('./assets/audio12.m4a')
      );
      setSound(newSound);
      await newSound.playAsync();
    } catch (error) {
      console.log("Erreur audio", error);
    }
  }

  useEffect(() => {
    return sound ? () => { sound.unloadAsync(); } : undefined;
  }, [sound]);

  const handleVoiceSearch = () => {
    Alert.alert(
      "Déglou (Écoute en cours...)",
      "Dites ce que vous cherchez (ex: Farmaasi, Hôpital)",
      [
        { text: "Annuler", style: "cancel" },
        { 
          text: "SIMULER WOLOF", 
          onPress: () => {
            setFilter('Pharmacies');
            setSearch('');
          }
        }
      ]
    );
  };

  const filtered = DATA_TOUBA.filter(item => {
    const matchTab = filter === 'Tout' || (filter === 'Pharmacies' && item.type === 'pharmacie') || (filter === 'Hôpitaux' && item.type === 'hopital');
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchGarde = onlyGarde ? item.isGarde === true : true;
    return matchTab && matchSearch && matchGarde;
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={[styles.header, { backgroundColor: DARK_GREEN }]}>
        <View style={styles.headerTop}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={styles.logo}>SaafaraTouba</Text>
            <TouchableOpacity onPress={parlerNomApp} style={{ marginLeft: 10 }}>
              <Ionicons name="volume-high" size={24} color="white" />
            </TouchableOpacity>
          </View>
          <View style={styles.locationBadge}><Text style={styles.locationText}>Touba, SN</Text></View>
        </View>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#888" />
          <TextInput placeholder="Rechercher..." style={{flex:1, marginLeft:10}} value={search} onChangeText={setSearch} />
          <TouchableOpacity onPress={handleVoiceSearch}>
            <Ionicons name="mic" size={24} color={DARK_GREEN} />
          </TouchableOpacity>
        </View>
        <View style={styles.filterTabs}>
          {['Tout', 'Pharmacies', 'Hôpitaux'].map((tab) => (
            <TouchableOpacity key={tab} onPress={() => setFilter(tab)} style={[styles.tabBtn, filter === tab && styles.tabBtnActive]}>
              <Text style={[styles.tabText, filter === tab && styles.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView style={{flex: 1}}>
        {activeAlert && (
          <View style={styles.patientAlertBox}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <MaterialCommunityIcons name="bell-ring" size={26} color="#D32F2F" />
              <Text style={styles.patientAlertTitle}>URGENCE SANGUINE : {activeAlert.bloodGroup}</Text>
            </View>
            <Text style={styles.patientAlertText}>Besoin critique à {activeAlert.hospital}.</Text>
            <TouchableOpacity style={styles.patientAlertBtn} onPress={() => Alert.alert("Action", "Merci pour votre engagement.")}>
              <Text style={{color: 'white', fontWeight: 'bold'}}>Je peux aider</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.mapBox}>
          <MapView style={styles.map} initialRegion={{ latitude: 14.8646, longitude: -15.8881, latitudeDelta: 0.07, longitudeDelta: 0.07 }}>
            {filtered.map(m => (
              <Marker key={m.id} coordinate={{ latitude: m.lat, longitude: m.lng }} pinColor={m.type === 'pharmacie' ? '#FFD700' : DARK_GREEN} />
            ))}
          </MapView>
        </View>

        <View style={{padding: 15}}>
          <View style={styles.actionRow}>
            <TouchableOpacity style={[styles.actionBtn, onlyGarde && {backgroundColor: '#E8F5E9'}]} onPress={() => setOnlyGarde(!onlyGarde)}>
              <MaterialCommunityIcons name="clock-check" size={22} color={DARK_GREEN} />
              <Text style={[styles.actionBtnText, {color: DARK_GREEN}]}>De Garde</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, {backgroundColor: '#FFEBEE'}]}>
              <MaterialCommunityIcons name="alert-decagram" size={22} color="#D32F2F" />
              <Text style={[styles.actionBtnText, {color: '#D32F2F'}]}>Urgence</Text>
            </TouchableOpacity>
          </View>

          {filtered.map(item => (
            <TouchableOpacity key={item.id} style={styles.card} onPress={() => Linking.openURL(`tel:${item.phone}`)}>
              <View style={[styles.cardIcon, {backgroundColor: '#F1F8E9'}]}>
                <MaterialCommunityIcons name={item.type === 'pharmacie' ? "pill" : "hospital-building"} size={26} color={DARK_GREEN} />
              </View>
              <View style={{flex:1, marginLeft:15}}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardSub}>{item.neighborhood} • {item.dist}</Text>
              </View>
              <Ionicons name="call" size={20} color={DARK_GREEN} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// --- ESPACE MÉDECIN ---
function DoctorScreen({ setAuth, navigation, patients, setPatients, route }) {
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const currentAlert = route.params?.activeAlert;

  const deletePatient = (id, name) => {
    Alert.alert("Suppression", `Retirer ${name} ?`, [
      { text: "Non" },
      { text: "Oui", style: "destructive", onPress: () => setPatients(patients.filter(p => p.id !== id)) }
    ]);
  };

  const launchAlert = (group) => {
    navigation.navigate('Accueil', { activeAlert: { hospital: "Hôpital Matlaboul Fawzaini", bloodGroup: group } });
    navigation.setParams({ activeAlert: { hospital: "Hôpital Matlaboul Fawzaini", bloodGroup: group } });
    Alert.alert("Succès", "Alerte diffusée à Touba.");
  };

  const stopAlert = () => {
    navigation.navigate('Accueil', { activeAlert: null });
    navigation.setParams({ activeAlert: null });
    Alert.alert("Terminé", "L'alerte a été retirée.");
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#EBF5FB' }]}>
      <View style={[styles.header, { backgroundColor: MEDICAL_BLUE, height: 110 }]}>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20}}>
          <Text style={styles.logo}>Dashboard Médecin</Text>
          <TouchableOpacity onPress={() => setAuth(false)}><Ionicons name="log-out" size={24} color="white" /></TouchableOpacity>
        </View>
      </View>
      <ScrollView style={{ padding: 20 }}>
        <Text style={styles.sectionTitle}>GESTION DES ALERTES SANG</Text>
        {currentAlert ? (
          <View style={styles.activeAlertControl}>
            <Text style={{color: 'white', fontWeight: 'bold'}}>ALERTE EN COURS : {currentAlert.bloodGroup}</Text>
            <TouchableOpacity style={styles.stopBtn} onPress={stopAlert}>
              <Text style={{color: '#D32F2F', fontWeight: 'bold', fontSize: 12}}>ARRÊTER L'ALERTE</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.doctorGrid}>
            {bloodGroups.map(group => (
              <TouchableOpacity key={group} style={styles.doctorBloodCard} onPress={() => launchAlert(group)}>
                <MaterialCommunityIcons name="blood-bag" size={24} color="#D32F2F" />
                <Text style={styles.doctorBloodText}>{group}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        <Text style={[styles.sectionTitle, {marginTop: 25}]}>LISTE DES DONNEURS ({patients.length})</Text>
        {patients.map(p => (
          <View key={p.id} style={styles.patientListCard}>
            <Ionicons name="person" size={18} color={MEDICAL_BLUE} />
            <View style={{marginLeft: 10, flex: 1}}>
                <Text style={{fontWeight: '500'}}>{p.name}</Text>
                <Text style={{fontSize: 12, color: '#D32F2F'}}>{p.blood}</Text>
            </View>
            <TouchableOpacity onPress={() => deletePatient(p.id, p.name)}>
              <Ionicons name="trash-outline" size={22} color="#D32F2F" />
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

// --- ESPACE INSCRIPTION ---
function ProfilScreen({ onRegister }) {
  const [name, setName] = useState('');
  const [selectedBlood, setSelectedBlood] = useState('O+');

  const handleRegister = () => {
    if (!name.trim()) return Alert.alert("Erreur", "Nom requis.");
    onRegister({ id: Math.random().toString(), name, blood: selectedBlood });
    setName('');
    Alert.alert("Succès", "Inscription validée.");
  };

  return (
    <SafeAreaView style={styles.centerPage}>
      <MaterialCommunityIcons name="account-plus" size={80} color={DARK_GREEN} />
      <Text style={styles.titlePage}>Devenir Donneur</Text>
      <TextInput placeholder="Votre Nom Complet" style={styles.input} value={name} onChangeText={setName} />
      <Text style={{fontWeight: 'bold', marginBottom: 10, alignSelf: 'flex-start'}}>Groupe Sanguin :</Text>
      <View style={styles.bloodGrid}>
        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(g => (
          <TouchableOpacity key={g} style={[styles.bloodChip, selectedBlood === g && {backgroundColor: DARK_GREEN}]} onPress={() => setSelectedBlood(g)}>
            <Text style={{color: selectedBlood === g ? 'white' : DARK_GREEN, fontWeight: 'bold'}}>{g}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity style={[styles.btn, {backgroundColor: DARK_GREEN, marginTop: 20}]} onPress={handleRegister}>
        <Text style={{color: 'white', fontWeight: 'bold'}}>S'INSCRIRE</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const Tab = createBottomTabNavigator();

export default function App() {
  const [patients, setPatients] = useState([
    { id: '1', name: "Moustapha Diop", blood: "O+" },
    { id: '2', name: "Awa Ndiaye", blood: "B-" },
    { id: '3', name: "Modou Fall", blood: "A+" }
  ]);
  const [isAuth, setIsAuth] = useState(false);

  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: DARK_GREEN }}>
        <Tab.Screen name="Accueil" component={HomeScreen} options={{ tabBarIcon: ({color}) => <Ionicons name="home" size={24} color={color} /> }}/>
        <Tab.Screen name="Médecin" options={{ tabBarIcon: ({color}) => <MaterialCommunityIcons name="doctor" size={24} color={color} /> }}>
          {(props) => isAuth ? 
            <DoctorScreen {...props} setAuth={setIsAuth} patients={patients} setPatients={setPatients} /> : 
            <SafeAreaView style={styles.centerPage}>
              <MaterialCommunityIcons name="shield-account" size={80} color={MEDICAL_BLUE} />
              <Text style={styles.titlePage}>Espace Médecin</Text>
              <TextInput placeholder="Code PIN (1234)" secureTextEntry style={styles.input} keyboardType="numeric" onChangeText={(v) => v === '1234' && setIsAuth(true)} />
            </SafeAreaView>
          }
        </Tab.Screen>
        <Tab.Screen name="Inscription" options={{ tabBarIcon: ({color}) => <Ionicons name="person-add" size={24} color={color} /> }}>
          {() => <ProfilScreen onRegister={(newP) => setPatients([...patients, newP])} />}
        </Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { padding: 20, paddingTop: 40, borderBottomLeftRadius: 25, borderBottomRightRadius: 25 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  logo: { color: 'white', fontSize: 22, fontWeight: 'bold' },
  locationBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15 },
  locationText: { color: 'white', fontSize: 11 },
  searchBar: { flexDirection: 'row', backgroundColor: 'white', borderRadius: 12, padding: 12, alignItems: 'center', marginBottom: 15 },
  filterTabs: { flexDirection: 'row', justifyContent: 'space-between' },
  tabBtn: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20 },
  tabBtnActive: { backgroundColor: 'white' },
  tabText: { color: 'rgba(255,255,255,0.8)', fontWeight: 'bold', fontSize: 12 },
  tabTextActive: { color: '#333' },
  mapBox: { height: 180, margin: 15, borderRadius: 15, overflow: 'hidden' },
  map: { width: '100%', height: '100%' },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 15, borderRadius: 15, width: '48%', elevation: 2 },
  actionBtnText: { marginLeft: 10, fontWeight: 'bold', fontSize: 12 },
  card: { flexDirection: 'row', backgroundColor: 'white', padding: 15, borderRadius: 18, marginBottom: 12, alignItems: 'center', elevation: 2 },
  cardIcon: { width: 45, height: 45, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  cardTitle: { fontWeight: 'bold', fontSize: 15 },
  cardSub: { color: '#666', fontSize: 11 },
  centerPage: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 25 },
  titlePage: { fontSize: 22, fontWeight: 'bold', marginVertical: 10 },
  input: { width: '100%', backgroundColor: 'white', padding: 15, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: '#DDD' },
  btn: { padding: 18, borderRadius: 12, width: '100%', alignItems: 'center' },
  bloodGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  bloodChip: { width: 65, height: 45, borderRadius: 10, margin: 5, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: DARK_GREEN },
  patientAlertBox: { backgroundColor: '#FFEBEE', margin: 15, padding: 15, borderRadius: 15, borderWidth: 1, borderColor: '#D32F2F', elevation: 4 },
  patientAlertTitle: { color: '#D32F2F', fontWeight: 'bold', marginLeft: 10, fontSize: 14 },
  patientAlertText: { marginVertical: 10, color: '#333', fontSize: 13 },
  patientAlertBtn: { backgroundColor: '#D32F2F', padding: 12, borderRadius: 10, alignItems: 'center' },
  activeAlertControl: { backgroundColor: '#D32F2F', padding: 20, borderRadius: 15, alignItems: 'center', elevation: 3 },
  stopBtn: { backgroundColor: 'white', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 10, marginTop: 10 },
  doctorGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  doctorBloodCard: { backgroundColor: 'white', width: '23%', padding: 10, borderRadius: 12, alignItems: 'center', marginBottom: 10, elevation: 2 },
  doctorBloodText: { fontSize: 16, fontWeight: 'bold' },
  sectionTitle: { fontWeight: 'bold', fontSize: 15, color: MEDICAL_BLUE, marginBottom: 10 },
  patientListCard: { flexDirection: 'row', backgroundColor: 'white', padding: 12, borderRadius: 10, marginBottom: 8, alignItems: 'center' }
});