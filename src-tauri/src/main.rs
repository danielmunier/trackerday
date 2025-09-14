// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use window_vibrancy::*;
use tauri::Manager;
use tauri::Position;
use std::sync::Mutex;

struct WindowState {
    is_expanded: bool,
}

#[tauri::command]
async fn get_window_state(state: tauri::State<'_, Mutex<WindowState>>) -> Result<bool, String> {
    let window_state = state.lock().unwrap();
    Ok(window_state.is_expanded)
}

#[tauri::command]
async fn toggle_window_position(window: tauri::WebviewWindow, state: tauri::State<'_, Mutex<WindowState>>) -> Result<bool, String> {
    let mut window_state = state.lock().unwrap();
    
    // Obter tamanho da tela (assumindo 1920x1080 como padrão, mas pode ser ajustado)
    let screen_width = 1920;
    let y_position = 100i32;
    
    if !window_state.is_expanded {
        // Expandir: definir largura completa e posicionar dentro da tela
                        let full_width = 320;
        let x_position = (screen_width - full_width) as i32;
        
        window.set_size(tauri::Size::Physical(tauri::PhysicalSize::new(full_width, 220)))
            .map_err(|e| e.to_string())?;
        window.set_position(Position::Physical(tauri::PhysicalPosition::new(x_position, y_position)))
            .map_err(|e| e.to_string())?;
        
        // Reaplicar acrylic para a janela expandida
        #[cfg(target_os = "windows")]
        apply_acrylic(&window, Some((18, 18, 18, 80)))
            .map_err(|e| e.to_string())?;
        
        window_state.is_expanded = true;
    } else {
        // Colapsar: definir largura e altura apenas para a aba
        let tab_width = 50;
        let tab_height = 70;
        let x_position = (screen_width - tab_width) as i32;
        
        window.set_size(tauri::Size::Physical(tauri::PhysicalSize::new(tab_width, tab_height)))
            .map_err(|e| e.to_string())?;
        window.set_position(Position::Physical(tauri::PhysicalPosition::new(x_position, y_position)))
            .map_err(|e| e.to_string())?;
        
        // Reaplicar acrylic para a aba colapsada
        #[cfg(target_os = "windows")]
        apply_acrylic(&window, Some((18, 18, 18, 80)))
            .map_err(|e| e.to_string())?;
        
        window_state.is_expanded = false;
    }
    
    Ok(window_state.is_expanded)
}

fn main() {
    tauri::Builder::default()
        .manage(Mutex::new(WindowState { is_expanded: false }))
        .invoke_handler(tauri::generate_handler![toggle_window_position, get_window_state])
        .setup(|app| {
            let window = app.get_webview_window("main").unwrap();
            
            // Configurar tamanho inicial apenas para a aba e posicionar na lateral direita
            let screen_width = 1920;
            let tab_width = 50;
            let tab_height = 100;
            let x_position = (screen_width - tab_width) as i32;
            let y_position = 100i32;
            
            window.set_size(tauri::Size::Physical(tauri::PhysicalSize::new(tab_width, tab_height))).unwrap();
            window.set_position(Position::Physical(tauri::PhysicalPosition::new(x_position, y_position))).unwrap();
   
            
            #[cfg(target_os = "windows")]
            apply_acrylic(&window, Some((18, 18, 18, 80)))
                .expect("Unsupported platform! 'apply_acrylic' is only supported on Windows");

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}