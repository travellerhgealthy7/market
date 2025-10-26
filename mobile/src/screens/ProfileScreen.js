import { SafeAreaView, ScrollView, View, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import useProfileForm from '../hooks/useProfileForm';

const userTypeOptions = [
  { value: 'buyer', label: 'Buyer' },
  { value: 'seller', label: 'Seller' },
  { value: 'delivery', label: 'Delivery' },
];

const buildAddressPayload = ({ line1, line2, city, latitude, longitude }) => {
  const hasValues = line1 || line2 || city || latitude || longitude;
  if (!hasValues) {
    return undefined;
  }

  const payload = {
    line1: line1 || undefined,
    line2: line2 || undefined,
    city: city || undefined,
  };

  if (latitude !== '') {
    payload.latitude = Number(latitude);
  }

  if (longitude !== '') {
    payload.longitude = Number(longitude);
  }

  return payload;
};

const buildPreferencesPayload = (categoriesString) => {
  if (!categoriesString) {
    return undefined;
  }

  const categories = categoriesString
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  if (categories.length === 0) {
    return undefined;
  }

  return { categories };
};

const buildSellerDetailsPayload = ({ userType, shopName, businessRegistrationNumber, deliveryRadius }) => {
  if (userType !== 'seller') {
    return undefined;
  }

  return {
    shopName: shopName || undefined,
    businessRegistrationNumber: businessRegistrationNumber || undefined,
    deliveryRadius: deliveryRadius ? Number(deliveryRadius) : undefined,
  };
};

const ProfileScreen = ({ navigation }) => {
  const { user, submitProfile, isSubmitting, error, success } = useProfileForm();
  const [localError, setLocalError] = useState('');

  const initialValues = useMemo(
    () => ({
      userType: user?.userType ?? 'buyer',
      fullName: user?.profile?.fullName ?? '',
      avatarUrl: user?.profile?.avatarUrl ?? '',
      line1: user?.profile?.address?.line1 ?? '',
      line2: user?.profile?.address?.line2 ?? '',
      city: user?.profile?.address?.city ?? '',
      latitude:
        typeof user?.profile?.address?.latitude === 'number'
          ? String(user.profile.address.latitude)
          : '',
      longitude:
        typeof user?.profile?.address?.longitude === 'number'
          ? String(user.profile.address.longitude)
          : '',
      categories: (user?.profile?.preferences?.categories ?? []).join(', '),
      shopName: user?.profile?.sellerDetails?.shopName ?? '',
      businessRegistrationNumber: user?.profile?.sellerDetails?.businessRegistrationNumber ?? '',
      deliveryRadius:
        typeof user?.profile?.sellerDetails?.deliveryRadius === 'number'
          ? String(user.profile.sellerDetails.deliveryRadius)
          : '',
    }),
    [user]
  );

  const [form, setForm] = useState(initialValues);

  useEffect(() => {
    setForm(initialValues);
  }, [initialValues]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    if (!form.fullName.trim()) {
      return 'Full name is required';
    }

    if (form.userType === 'seller' && !form.shopName.trim()) {
      return 'Shop name is required for sellers';
    }

    if (form.latitude && (Number(form.latitude) < -90 || Number(form.latitude) > 90)) {
      return 'Latitude must be between -90 and 90';
    }

    if (form.longitude && (Number(form.longitude) < -180 || Number(form.longitude) > 180)) {
      return 'Longitude must be between -180 and 180';
    }

    if (form.deliveryRadius && (Number(form.deliveryRadius) < 0 || Number(form.deliveryRadius) > 50)) {
      return 'Delivery radius must be between 0 and 50 km';
    }

    return '';
  };

  const handleSubmit = () => {
    const validationError = validate();
    if (validationError) {
      setLocalError(validationError);
      return;
    }

    setLocalError('');

    const payload = {
      userType: form.userType,
      profile: {
        fullName: form.fullName,
        avatarUrl: form.avatarUrl || undefined,
        address: buildAddressPayload(form),
        preferences: buildPreferencesPayload(form.categories),
        sellerDetails: buildSellerDetailsPayload({
          userType: form.userType,
          shopName: form.shopName,
          businessRegistrationNumber: form.businessRegistrationNumber,
          deliveryRadius: form.deliveryRadius,
        }),
      },
    };

    submitProfile(payload, (updatedUser) => {
      if (updatedUser.isProfileComplete) {
        navigation.reset({ index: 0, routes: [{ name: 'Shops' }] });
      }
    });
  };

  const renderUserTypeOption = (option) => {
    const isActive = form.userType === option.value;
    return (
      <Pressable
        key={option.value}
        onPress={() => handleChange('userType', option.value)}
        style={{
          paddingVertical: 10,
          paddingHorizontal: 16,
          borderRadius: 999,
          backgroundColor: isActive ? '#5a68ff' : '#e2e8f0',
        }}
      >
        <Text style={{ color: isActive ? '#fff' : '#1e293b', fontWeight: '600' }}>{option.label}</Text>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 48, gap: 24 }}>
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 30, fontWeight: '700', color: '#0f172a' }}>Complete your profile</Text>
          <Text style={{ fontSize: 15, color: '#64748b' }}>
            Share a few details so we can personalize recommendations and enable try-on and delivery experiences.
          </Text>
        </View>

        {success ? (
          <View style={{ backgroundColor: '#dcfce7', padding: 12, borderRadius: 12 }}>
            <Text style={{ color: '#166534' }}>{success}</Text>
          </View>
        ) : null}

        {error || localError ? (
          <View style={{ backgroundColor: '#fee2e2', padding: 12, borderRadius: 12 }}>
            <Text style={{ color: '#991b1b' }}>{localError || error}</Text>
          </View>
        ) : null}

        <View style={{ gap: 24 }}>
          <View style={{ gap: 12 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', color: '#475569' }}>Account type</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>{userTypeOptions.map(renderUserTypeOption)}</View>
          </View>

          <View style={{ gap: 12 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', color: '#475569' }}>Full name</Text>
            <TextInput
              value={form.fullName}
              onChangeText={(text) => handleChange('fullName', text)}
              placeholder="Your name"
              style={{
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#cbd5f5',
                paddingVertical: 12,
                paddingHorizontal: 16,
                fontSize: 16,
                color: '#0f172a',
              }}
            />
          </View>

          <View style={{ gap: 12 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', color: '#475569' }}>Avatar URL</Text>
            <TextInput
              value={form.avatarUrl}
              onChangeText={(text) => handleChange('avatarUrl', text)}
              placeholder="https://"
              autoCapitalize="none"
              style={{
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#cbd5f5',
                paddingVertical: 12,
                paddingHorizontal: 16,
                fontSize: 16,
                color: '#0f172a',
              }}
            />
          </View>

          <View style={{ gap: 12 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', color: '#475569' }}>Preferred categories</Text>
            <TextInput
              value={form.categories}
              onChangeText={(text) => handleChange('categories', text)}
              placeholder="Clothing, Electronics, Services"
              multiline
              style={{
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#cbd5f5',
                paddingVertical: 12,
                paddingHorizontal: 16,
                fontSize: 16,
                color: '#0f172a',
                minHeight: 80,
              }}
            />
            <Text style={{ fontSize: 12, color: '#94a3b8' }}>
              Separate categories with commas to power AI recommendations.
            </Text>
          </View>

          <View style={{ gap: 12 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a' }}>Primary address</Text>
            <View style={{ gap: 10 }}>
              <TextInput
                value={form.line1}
                onChangeText={(text) => handleChange('line1', text)}
                placeholder="Address line 1"
                style={{
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: '#cbd5f5',
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  fontSize: 16,
                  color: '#0f172a',
                }}
              />
              <TextInput
                value={form.line2}
                onChangeText={(text) => handleChange('line2', text)}
                placeholder="Address line 2"
                style={{
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: '#cbd5f5',
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  fontSize: 16,
                  color: '#0f172a',
                }}
              />
              <TextInput
                value={form.city}
                onChangeText={(text) => handleChange('city', text)}
                placeholder="City / Area"
                style={{
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: '#cbd5f5',
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  fontSize: 16,
                  color: '#0f172a',
                }}
              />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TextInput
                  value={form.latitude}
                  onChangeText={(text) => handleChange('latitude', text)}
                  placeholder="Latitude"
                  keyboardType="numeric"
                  style={{
                    flex: 1,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: '#cbd5f5',
                    paddingVertical: 12,
                    paddingHorizontal: 16,
                    fontSize: 16,
                    color: '#0f172a',
                  }}
                />
                <TextInput
                  value={form.longitude}
                  onChangeText={(text) => handleChange('longitude', text)}
                  placeholder="Longitude"
                  keyboardType="numeric"
                  style={{
                    flex: 1,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: '#cbd5f5',
                    paddingVertical: 12,
                    paddingHorizontal: 16,
                    fontSize: 16,
                    color: '#0f172a',
                  }}
                />
              </View>
            </View>
          </View>

          {form.userType === 'seller' ? (
            <View style={{ gap: 12 }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a' }}>Seller details</Text>
              <View style={{ gap: 10 }}>
                <TextInput
                  value={form.shopName}
                  onChangeText={(text) => handleChange('shopName', text)}
                  placeholder="Shop name"
                  style={{
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: '#cbd5f5',
                    paddingVertical: 12,
                    paddingHorizontal: 16,
                    fontSize: 16,
                    color: '#0f172a',
                  }}
                />
                <TextInput
                  value={form.businessRegistrationNumber}
                  onChangeText={(text) => handleChange('businessRegistrationNumber', text)}
                  placeholder="Business registration number"
                  style={{
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: '#cbd5f5',
                    paddingVertical: 12,
                    paddingHorizontal: 16,
                    fontSize: 16,
                    color: '#0f172a',
                  }}
                />
                <TextInput
                  value={form.deliveryRadius}
                  onChangeText={(text) => handleChange('deliveryRadius', text)}
                  placeholder="Delivery radius (km)"
                  keyboardType="numeric"
                  style={{
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: '#cbd5f5',
                    paddingVertical: 12,
                    paddingHorizontal: 16,
                    fontSize: 16,
                    color: '#0f172a',
                  }}
                />
              </View>
            </View>
          ) : null}
        </View>

        <Pressable
          onPress={handleSubmit}
          disabled={isSubmitting}
          style={{
            backgroundColor: '#5a68ff',
            paddingVertical: 14,
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            gap: 8,
          }}
        >
          {isSubmitting ? <ActivityIndicator color="#fff" /> : null}
          <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>
            {isSubmitting ? 'Saving profile…' : 'Save and continue'}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileScreen;
