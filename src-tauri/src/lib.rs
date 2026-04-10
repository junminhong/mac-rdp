use serde::Deserialize;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RdpConfig {
    host: String,
    user: String,
    pass: String,
    domain: Option<String>,
    resolution: String,
    color_depth: String,
    share_clipboard: bool,
    audio: String,
    ui_scale: String,
}

#[tauri::command]
fn connect_rdp(config: RdpConfig) -> Result<String, String> {
    use std::net::{TcpStream, ToSocketAddrs};
    use std::process::Command;
    use std::time::Duration;

    // Pre-flight check & Input Validation to prevent injection
    if config.host.contains(' ') || config.host.contains('\\') || config.host.contains('"') || config.host.contains('\'') {
        return Err("Invalid characters in host address.".into());
    }
    if config.user.contains(' ') || config.user.contains('"') || config.user.contains('\'') || config.user.contains('/') {
        return Err("Invalid characters in username.".into());
    }

    // Make sure the machine is actually open for RDP
    let target = if config.host.contains(':') {
        config.host.clone()
    } else {
        format!("{}:3389", config.host)
    };

    if let Ok(mut addrs) = target.to_socket_addrs() {
        if let Some(addr) = addrs.next() {
            if TcpStream::connect_timeout(&addr, Duration::from_secs(3)).is_err() {
                return Err(format!(
                    "Host '{}' is offline or RDP port is closed.",
                    config.host
                ));
            }
        } else {
            return Err(format!("Could not resolve hostname '{}'.", config.host));
        }
    } else {
        return Err(format!("Invalid host address: '{}'", config.host));
    }

    let mut binary = "sdl-freerdp";
    // Check if arm mac homebrew path works if sdl-freerdp is not in PATH
    if std::path::Path::new("/opt/homebrew/bin/sdl-freerdp").exists() {
        binary = "/opt/homebrew/bin/sdl-freerdp";
    } else if std::path::Path::new("/usr/local/bin/sdl-freerdp").exists() {
        binary = "/usr/local/bin/sdl-freerdp";
    }

    let mut cmd = Command::new(binary);
    cmd.arg(format!("/v:{}", config.host));
    if !config.user.is_empty() {
        cmd.arg(format!("/u:{}", config.user));
    }
    if !config.pass.is_empty() {
        cmd.arg(format!("/p:{}", config.pass));
    }
    if let Some(d) = config.domain {
        if !d.is_empty() {
            cmd.arg(format!("/d:{}", d));
        }
    }

    // Resolution handling
    match config.resolution.as_str() {
        "fullscreen" => {
            cmd.arg("/f");
        }
        "dynamic" => {
            cmd.arg("/dynamic-resolution");
        }
        res if res.contains("x") => {
            cmd.arg(format!("/size:{}", res));
        }
        _ => {
            cmd.arg("/dynamic-resolution");
        }
    }

    // High DPI Scaling
    cmd.arg("/scale:100");
    if config.ui_scale != "100" {
        cmd.arg(format!("/scale-desktop:{}", config.ui_scale));
    }

    // Color depth
    cmd.arg(format!("/bpp:{}", config.color_depth));

    // Audio
    match config.audio.as_str() {
        "local" => {
            cmd.arg("/audio-mode:0");
        }
        "remote" => {
            cmd.arg("/audio-mode:1");
        }
        "none" => {
            cmd.arg("/audio-mode:2");
        }
        _ => {
            cmd.arg("/audio-mode:0");
        }
    }

    // Clipboard
    if config.share_clipboard {
        cmd.arg("+clipboard");
    } else {
        cmd.arg("-clipboard");
    }

    cmd.arg("/cert:ignore");
    cmd.arg("/network:auto");

    use std::io::Read;
    use std::process::Stdio;

    cmd.stdout(Stdio::piped()).stderr(Stdio::piped());

    match cmd.spawn() {
        Ok(mut child) => {
            // Give RDP 1.5 seconds to negotiate. If it fails (bad IP/pass), it usually exits quickly.
            std::thread::sleep(std::time::Duration::from_millis(1500));

            match child.try_wait() {
                Ok(Some(status)) => {
                    // Process exited immediately! Read stderr to find out why.
                    let mut error_msg = String::new();
                    if let Some(mut stderr) = child.stderr.take() {
                        let _ = stderr.read_to_string(&mut error_msg);
                    }

                    if status.success() {
                        Ok("Session closed.".into())
                    } else {
                        // sdl-freerdp dumps a lot of logs. Let's try to get the last meaningful line, or show partial
                        let clean_err = error_msg.lines()
                            .filter(|l| l.contains("[ERROR]") || l.contains("Failure"))
                            .last()
                            .unwrap_or("Connection failed (Network timeout, bad host, or wrong credentials)");

                        Err(clean_err.to_string())
                    }
                }
                Ok(None) => {
                    // Process is still happily running!
                    Ok(format!("Successfully connected to {}.", config.host))
                }
                Err(e) => Err(format!("Could not monitor connection: {}", e)),
            }
        }
        Err(e) => {
            if e.kind() == std::io::ErrorKind::NotFound {
                Err("sdl-freerdp not found. Please install via 'brew install freerdp'.".into())
            } else {
                Err(format!("Failed to start RDP: {}", e))
            }
        }
    }
}

#[tauri::command]
fn save_connections(json_str: String) -> Result<(), String> {
    let path =
        std::env::var("HOME").unwrap_or_else(|_| ".".to_string()) + "/.macRdpConnections.json";
    std::fs::write(path, json_str).map_err(|e| e.to_string())
}

#[tauri::command]
fn load_connections() -> Result<String, String> {
    let path =
        std::env::var("HOME").unwrap_or_else(|_| ".".to_string()) + "/.macRdpConnections.json";
    match std::fs::read_to_string(path) {
        Ok(s) => Ok(s),
        Err(_) => Ok("[]".to_string()), // Return empty array JSON if file doesn't exist
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            use tauri::Manager;
            let data_dir = app
                .path()
                .app_local_data_dir()
                .unwrap_or_else(|_| std::path::PathBuf::from("."));
            if !data_dir.exists() {
                let _ = std::fs::create_dir_all(&data_dir);
            }
            let salt_path = data_dir.join("salt.txt");
            app.handle().plugin(tauri_plugin_stronghold::Builder::with_argon2(&salt_path).build())?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            connect_rdp,
            save_connections,
            load_connections
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
