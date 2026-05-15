import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { 
    FieldType, 
    generateSoccerField, 
    generateBasketballCourt, 
    generateHandballCourt, 
    generateVolleyballCourt, 
    generateKabaddiCourt, 
    generateSwimmingPool 
} from '../../utils/fieldGeometry';

interface FieldGeneratorDialogProps {
  visible: boolean;
  onClose: () => void;
  onGenerate: (waypoints: { latitude: number; longitude: number }[], altitude?: number) => void;
  onShowDXFTemplates: () => void;
  defaultCenter?: { lat: number; lng: number; alt?: number };
}

const FIELD_TYPES: { label: string; value: FieldType; icon: string; defaultLen: number; defaultWid: number }[] = [
  { label: 'Football (FIFA)', value: 'soccer', icon: 'soccer', defaultLen: 105, defaultWid: 68 },
  { label: 'Basketball', value: 'basketball', icon: 'basketball', defaultLen: 28, defaultWid: 15 },
  { label: 'Handball', value: 'handball', icon: 'handball', defaultLen: 40, defaultWid: 20 },
  { label: 'Volleyball', value: 'volleyball', icon: 'volleyball', defaultLen: 18, defaultWid: 9 },
  { label: 'Kabaddi (Pro)', value: 'kabaddi', icon: 'run', defaultLen: 13, defaultWid: 10 },
  { label: 'Swimming Pool', value: 'swimming', icon: 'pool', defaultLen: 50, defaultWid: 25 },
];

export const FieldGeneratorDialog: React.FC<FieldGeneratorDialogProps> = ({
  visible,
  onClose,
  onGenerate,
  onShowDXFTemplates,
  defaultCenter,
}) => {
  const [selectedType, setSelectedType] = useState<FieldType>('soccer');
  const [centerLat, setCenterLat] = useState(defaultCenter?.lat?.toString() ?? '13.0827');
  const [centerLng, setCenterLng] = useState(defaultCenter?.lng?.toString() ?? '80.2707');
  const [length, setLength] = useState('105');
  const [width, setWidth] = useState('68');
  const [rotation, setRotation] = useState('0');
  const [altitude, setAltitude] = useState(defaultCenter?.alt?.toString() ?? '0');

  useEffect(() => {
    if (defaultCenter) {
      setCenterLat(defaultCenter.lat.toString());
      setCenterLng(defaultCenter.lng.toString());
      if (defaultCenter.alt) setAltitude(defaultCenter.alt.toString());
    }
  }, [defaultCenter]);

  const applyCurrentLocation = () => {
    if (defaultCenter) {
      setCenterLat(defaultCenter.lat.toString());
      setCenterLng(defaultCenter.lng.toString());
      if (defaultCenter.alt) setAltitude(defaultCenter.alt.toString());
    }
  };

  const handleTypeSelect = (type: FieldType) => {
    setSelectedType(type);
    const config = FIELD_TYPES.find(f => f.value === type);
    if (config) {
      setLength(config.defaultLen.toString());
      setWidth(config.defaultWid.toString());
    }
  };

  const handleGenerate = () => {
    const params = {
      type: selectedType,
      centerLat: parseFloat(centerLat),
      centerLng: parseFloat(centerLng),
      lengthM: parseFloat(length),
      widthM: parseFloat(width),
      rotationDeg: parseFloat(rotation),
      altitude: parseFloat(altitude) || 0,
    };

    if (isNaN(params.centerLat) || isNaN(params.centerLng) || isNaN(params.lengthM) || isNaN(params.widthM)) {
      Alert.alert('Invalid Input', 'Please check your coordinates and dimensions.');
      return;
    }

    let waypoints: { latitude: number; longitude: number }[] = [];
    switch (selectedType) {
      case 'soccer': waypoints = generateSoccerField(params); break;
      case 'basketball': waypoints = generateBasketballCourt(params); break;
      case 'handball': waypoints = generateHandballCourt(params); break;
      case 'volleyball': waypoints = generateVolleyballCourt(params); break;
      case 'kabaddi': waypoints = generateKabaddiCourt(params); break;
      case 'swimming': waypoints = generateSwimmingPool(params); break;
    }

    onGenerate(waypoints, params.altitude);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          <View style={styles.header}>
            <MaterialCommunityIcons name="vector-square" size={24} color={colors.accent} />
            <Text style={styles.title}>MARKING TOOLS</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <MaterialCommunityIcons name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            <Text style={styles.sectionTitle}>Select Sport</Text>
            <View style={styles.typeGrid}>
              <TouchableOpacity
                style={[styles.typeBtn, { borderColor: colors.greenBtn + '40', backgroundColor: colors.greenBtn + '10' }]}
                onPress={() => {
                  onClose();
                  setTimeout(onShowDXFTemplates, 100);
                }}
              >
                <MaterialCommunityIcons 
                  name="file-cad" 
                  size={24} 
                  color={colors.greenBtn} 
                />
                <Text style={[styles.typeLabel, { color: colors.greenBtn }]}>
                  DXF Templates
                </Text>
              </TouchableOpacity>

              {FIELD_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={[styles.typeBtn, selectedType === type.value && styles.typeBtnActive]}
                  onPress={() => handleTypeSelect(type.value)}
                >
                  <MaterialCommunityIcons 
                    name={type.icon as any} 
                    size={22} 
                    color={selectedType === type.value ? '#fff' : colors.textSecondary} 
                  />
                  <Text style={[styles.typeLabel, selectedType === type.value && styles.typeLabelActive]}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.section}>
              <View style={styles.locationHeader}>
                <Text style={styles.sectionTitle}>Location & Orientation</Text>
                <TouchableOpacity style={styles.useLocationBtn} onPress={applyCurrentLocation} activeOpacity={0.7}>
                  <MaterialCommunityIcons name="crosshairs-gps" size={14} color="#fff" />
                  <Text style={styles.useLocationText}>USE MY LOCATION</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.row}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Latitude</Text>
                  <TextInput style={styles.input} value={centerLat} onChangeText={setCenterLat} keyboardType="numeric" />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Longitude</Text>
                  <TextInput style={styles.input} value={centerLng} onChangeText={setCenterLng} keyboardType="numeric" />
                </View>
              </View>
              <View style={styles.row}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Rotation (°)</Text>
                  <TextInput style={styles.input} value={rotation} onChangeText={setRotation} keyboardType="numeric" placeholder="0 = North" />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Altitude (m)</Text>
                  <TextInput style={styles.input} value={altitude} onChangeText={setAltitude} keyboardType="numeric" />
                </View>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Dimensions (Meters)</Text>
              <View style={styles.row}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Length (Y-Axis)</Text>
                  <TextInput style={styles.input} value={length} onChangeText={setLength} keyboardType="numeric" />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Width (X-Axis)</Text>
                  <TextInput style={styles.input} value={width} onChangeText={setWidth} keyboardType="numeric" />
                </View>
              </View>
            </View>

            <TouchableOpacity style={styles.generateBtn} onPress={handleGenerate} activeOpacity={0.8}>
              <MaterialCommunityIcons name="check-decagram" size={20} color="#fff" />
              <Text style={styles.generateText}>Generate Marking Points</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 10, 24, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dialog: {
    backgroundColor: colors.panelBg,
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 550,
    maxHeight: '90%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    gap: 20,
  },
  section: {
    gap: 12,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  useLocationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.blueBtn,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  useLocationText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.accent,
    letterSpacing: 1,
    marginBottom: 5,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  typeBtn: {
    width: '31%',
    aspectRatio: 1,
    backgroundColor: colors.cardBg,
    borderRadius: 12,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    gap: 8,
  },
  typeBtnActive: {
    backgroundColor: colors.blueBtn,
    borderColor: colors.accent,
  },
  typeLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
    textAlign: 'center',
  },
  typeLabelActive: {
    color: '#fff',
  },
  row: {
    flexDirection: 'row',
    gap: 15,
  },
  inputGroup: {
    flex: 1,
    gap: 6,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
  },
  input: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    color: '#F1F5F9',
    fontSize: 14,
    fontWeight: '600',
  },
  generateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.greenBtn,
    borderRadius: 14,
    paddingVertical: 16,
    marginTop: 10,
  },
  generateText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 0.5,
  },
});
