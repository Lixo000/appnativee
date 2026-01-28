import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';

type Task = {
  id: string;
  title: string;
  time: string; // HH:MM
};

export default function App() {
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [lastTriggered, setLastTriggered] = useState<string | null>(null);

  // 📦 Carregar tarefas
  useEffect(() => {
    loadTasks();
  }, []);

  // ⏱️ Checar horário a cada segundo (precisão)
  useEffect(() => {
    const interval = setInterval(checkTasks, 1000);
    return () => clearInterval(interval);
  }, [tasks, lastTriggered]);

  async function loadTasks() {
    const data = await AsyncStorage.getItem('tasks');
    if (data) setTasks(JSON.parse(data));
  }

  async function saveTasks(newTasks: Task[]) {
    setTasks(newTasks);
    await AsyncStorage.setItem('tasks', JSON.stringify(newTasks));
  }

  function checkTasks() {
    const now = new Date();

    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds();

    const current = `${hours}:${minutes}`;

    if (seconds !== 0) return;
    if (current === lastTriggered) return;

    tasks.forEach((task) => {
      if (task.time === current) {
        Vibration.vibrate([0, 500, 300, 500]);

        Alert.alert(
          '⏰ Hora da tarefa!',
          task.title,
          [{ text: 'OK' }],
          { cancelable: true }
        );

        setLastTriggered(current);
      }
    });
  }

  function handleTimeChange(text: string) {
    let numbers = text.replace(/\D/g, '');
    if (numbers.length > 4) numbers = numbers.slice(0, 4);
    if (numbers.length >= 3) {
      numbers = `${numbers.slice(0, 2)}:${numbers.slice(2)}`;
    }
    setTime(numbers);
  }

  function isValidTime(t: string) {
    if (!/^\d{2}:\d{2}$/.test(t)) return false;
    const [h, m] = t.split(':').map(Number);
    return h >= 0 && h <= 23 && m >= 0 && m <= 59;
  }

  async function addTask() {
    if (!title || !isValidTime(time)) return;

    const newTask: Task = {
      id: Date.now().toString(),
      title,
      time,
    };

    await saveTasks([...tasks, newTask]);
    setTitle('');
    setTime('');
  }

  function deleteTask(id: string) {
    const newTasks = tasks.filter((t) => t.id !== id);
    saveTasks(newTasks);
  }

  const isButtonDisabled = !title || !isValidTime(time);

  return (
    <View style={styles.container}>
      {/* 🔥 TÍTULO CENTRALIZADO */}
      <Text style={styles.title}>★｡⏰Agenda⏰｡★</Text>

      <TextInput
        placeholder="Nome da tarefa"
        placeholderTextColor="#aaa"
        value={title}
        onChangeText={setTitle}
        style={styles.input}
      />

      <TextInput
        placeholder="Horário (HH:MM)"
        placeholderTextColor="#aaa"
        value={time}
        onChangeText={handleTimeChange}
        keyboardType="number-pad"
        maxLength={5}
        style={styles.input}
      />

      <TouchableOpacity
        style={[styles.button, isButtonDisabled && styles.buttonDisabled]}
        onPress={addTask}
        disabled={isButtonDisabled}
      >
        <Text style={styles.buttonText}>Agendar</Text>
      </TouchableOpacity>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.taskCard}>
            <View>
              <Text style={styles.taskTime}>⏰ {item.time}</Text>
              <Text style={styles.taskTitle}>{item.title}</Text>
            </View>

            <TouchableOpacity onPress={() => deleteTask(item.id)}>
              <Text style={styles.deleteButton}>🗑️</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#460000',
    padding: 20,
    paddingTop: 50,
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 25,
  },
  input: {
    backgroundColor: '#000000',
    color: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  button: {
    backgroundColor: '#f70000',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    backgroundColor: '#555',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  taskCard: {
    backgroundColor: '#000000',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskTime: {
    color: '#e2e2e2',
    fontSize: 14,
    marginBottom: 4,
  },
  taskTitle: {
    color: '#fff',
    fontSize: 16,
  },
  deleteButton: {
    fontSize: 20,
    color: '#ff5555',
  },
});
