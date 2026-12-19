import { ActivityIndicator, Pressable, Text, View } from 'react-native';

type Props = {
  onPress: () => void;
  loading: boolean;
};

export function GoogleLoginButton({ onPress, loading }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Continue with Google"
      disabled={loading}
      onPress={onPress}
      className={`min-h-[52px] w-full max-w-[380px] items-center justify-center rounded-[10px] border border-slate-300 bg-white active:bg-slate-50 ${
        loading ? 'opacity-70' : ''
      }`}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#202124" />
      ) : (
        <View className="flex-row items-center gap-3">
          <View className="h-6 w-6 items-center justify-center">
            <Text className="text-[20px] font-bold text-blue-500">G</Text>
          </View>
          <Text className="text-[16px] font-semibold text-slate-800">
            Continue with Google
          </Text>
        </View>
      )}
    </Pressable>
  );
}
