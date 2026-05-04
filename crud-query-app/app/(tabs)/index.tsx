import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const BASE_URL = "https://jsonplaceholder.typicode.com";

// ----------------------
// API FUNCTIONS
// ----------------------
const api = {
  getPosts: async () => {
    const res = await fetch(`${BASE_URL}/posts`);
    return res.json();
  },

  createPost: async (data: any) => {
    const res = await fetch(`${BASE_URL}/posts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  updatePost: async (id: number, data: any) => {
    const res = await fetch(`${BASE_URL}/posts/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  patchPost: async (id: number, data: any) => {
    const res = await fetch(`${BASE_URL}/posts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  deletePost: async (id: number) => {
    const res = await fetch(`${BASE_URL}/posts/${id}`, {
      method: "DELETE",
    });
    return res.json();
  },
};

// ----------------------
// MAIN SCREEN
// ----------------------
export default function Index() {
  const [userIdFilter, setUserIdFilter] = useState("");
  const [newPost, setNewPost] = useState({ title: "", body: "" });

  const queryClient = useQueryClient();

  // GET POSTS
  const { data: posts, isLoading } = useQuery({
    queryKey: ["posts", userIdFilter],
    queryFn: async () => {
      const all = await api.getPosts();
      return userIdFilter
        ? all.filter((p: any) => p.userId == userIdFilter)
        : all;
    },
  });

  // CREATE
  const createMutation = useMutation({
    mutationFn: api.createPost,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["posts"] }),
  });

  // UPDATE (PUT)
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: any) => api.updatePost(id, data),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["posts"] }),
  });

  // PATCH
  const patchMutation = useMutation({
    mutationFn: ({ id, title }: any) => api.patchPost(id, { title }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["posts"] }),
  });

  // DELETE
  const deleteMutation = useMutation({
    mutationFn: api.deletePost,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["posts"] }),
  });

 if (isLoading) return (
  <Text>Loading posts...</Text>
);


  return (
  <View style={styles.container}>
    <Text style={styles.header}> Posts Manager</Text>

    {/* FILTER */}
    <TextInput
      placeholder="Filter by User ID"
      value={userIdFilter}
      onChangeText={setUserIdFilter}
      style={styles.input}
    />

    {/* CREATE */}
    <Text style={styles.sectionTitle}>Create a Post</Text>

    <TextInput
      placeholder="Title"
      value={newPost.title}
      onChangeText={(t) => setNewPost({ ...newPost, title: t })}
      style={styles.input}
    />

    <TextInput
      placeholder="Body"
      value={newPost.body}
      onChangeText={(b) => setNewPost({ ...newPost, body: b })}
      style={styles.input}
    />

    <TouchableOpacity
      style={styles.primaryButton}
      onPress={() => createMutation.mutate(newPost)}
    >
      <Text style={styles.primaryButtonText}>Create Post</Text>
    </TouchableOpacity>

    {/* LIST */}
    <FlatList
      data={posts}
      keyExtractor={(item: any) => item.id.toString()}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardBody}>{item.body}</Text>

          <View style={styles.row}>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() =>
                updateMutation.mutate({
                  id: item.id,
                  data: { title: "Updated Title", body: "Updated Body" },
                })
              }
            >
              <Text style={styles.buttonText}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.patchButton}
              onPress={() =>
                patchMutation.mutate({
                  id: item.id,
                  title: "Patched Title",
                })
              }
            >
              <Text style={styles.buttonText}>Patch</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => deleteMutation.mutate(item.id)}
            >
              <Text style={styles.buttonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    />
  </View>
);
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f7f7f7",
  },
  header: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 6,
  },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  primaryButton: {
    backgroundColor: "#4a67ff",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 20,
  },
  primaryButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  card: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 6,
  },
  cardBody: {
    fontSize: 14,
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  editButton: {
    backgroundColor: "#4caf50",
    padding: 8,
    borderRadius: 6,
  },
  patchButton: {
    backgroundColor: "#ff9800",
    padding: 8,
    borderRadius: 6,
  },
  deleteButton: {
    backgroundColor: "#f44336",
    padding: 8,
    borderRadius: 6,
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
  },
});
