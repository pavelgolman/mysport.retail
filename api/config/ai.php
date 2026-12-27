<?php

return [
    'history_limit' => 16,
    'max_tool_rounds' => 6,
    'embedding_model' => 'text-embedding-3-small',
    'search_limit' => 8,
    'voice_max_seconds' => 120,
    'photo_limit' => 3,
    'photo_album_wait_ms' => 1500,
    'transcription_model' => 'gpt-transcribe',
    'ffmpeg_binary' => env('AI_FFMPEG_BINARY', 'ffmpeg'),
    'whisper_binary' => env('AI_WHISPER_BINARY'),
    'whisper_model' => env('AI_WHISPER_MODEL', storage_path('app/whisper/ggml-tiny.bin')),
];
