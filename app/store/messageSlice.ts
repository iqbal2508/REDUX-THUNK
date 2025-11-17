import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

export const fetchMessages = createAsyncThunk(
  "messages/fetchMessages",
  async () => {
    const data = await new Promise((resolve) =>
      setTimeout(
        () => resolve(["Hello", "Apa kabar?", "Ini pesan dari Redux Thunk"]),
        1200
      )
    );
    return data;
  }
);

const messageSlice = createSlice({
  name: "messages",
  initialState: {
    messages: [] as string[],
    loading: false,
    error: "",
  },
  reducers: {
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMessages.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.loading = false;
        state.messages = action.payload as string[];
      })
      .addCase(fetchMessages.rejected, (state) => {
        state.loading = false;
        state.error = "Gagal mengambil pesan";
      });
  },
});

export const { addMessage } = messageSlice.actions;
export default messageSlice.reducer;
