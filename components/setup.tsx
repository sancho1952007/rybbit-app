import AsyncStorage from "@react-native-async-storage/async-storage";
import { Link } from "expo-router";
import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

export default function SetupPage({ setUrlFunction }: { setUrlFunction: (url: string) => void }) {
    const [inputValue, setInputValue] = useState('');

    const isValidURL = () => {
        return inputValue.match(/^https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&\/=]*)$/);
    }

    return (
        <View style={{
            flex: 1,
            backgroundColor: '#141414'
        }}>
            <View style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
            }}>
                <Text style={{
                    marginBottom: 20,
                    fontSize: 24,
                    color: 'white',
                    fontWeight: 'bold',
                }}>Enter Rybbit URL</Text>

                <TextInput
                    style={{
                        width: '80%',
                        padding: 10,
                        backgroundColor: 'rgba(29, 29, 29, 1)',
                        borderRadius: 5,
                        color: 'white',
                        fontSize: 16,
                    }}
                    placeholder="https://rybbit.example.com"
                    placeholderTextColor="rgba(255, 255, 255, 0.5)"
                    value={inputValue}
                    onChangeText={setInputValue}
                    autoCapitalize="none"
                    keyboardType="url"
                />

                <TouchableOpacity
                    disabled={!isValidURL()}
                    style={{
                        width: '80%',
                        marginTop: 20,
                        backgroundColor: isValidURL() ? '#1E90FF' : '#67adf4ff',
                        paddingVertical: 10,
                        paddingHorizontal: 20,
                        borderRadius: 5,
                    }}
                    onPress={async () => {
                        AsyncStorage.setItem('rybbit-instance-url', inputValue);
                        setUrlFunction(inputValue);
                    }}
                >
                    <Text style={{
                        fontSize: 18,
                        color: 'white',
                        textAlign: 'center',
                    }}>Continue</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={{ marginTop: 20 }}
                    onPress={() => {
                        setInputValue('https://app.rybbit.io');
                    }}
                >
                    <Text style={{
                        fontSize: 16,
                        color: 'white',
                        textDecorationLine: 'underline',
                    }}>
                        I am using the default Rybbit URL
                    </Text>
                </TouchableOpacity>
            </View>
            <Text style={{
                color: 'white',
                textAlign: 'center',
                marginBottom: 20,
            }}>This app is built with ❤️ by{" "}
                <Link href={'https://sancho1952007.github.io?utm_source=rybbit_app'} style={{ color: 'lightblue' }}>
                    Sancho Godinho
                </Link>
            </Text>
        </View>
    );
}