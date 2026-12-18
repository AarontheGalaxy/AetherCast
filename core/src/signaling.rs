//! 🐢 WebSocket-based signaling server for WebRTC
//! 🐢 Developed by @AarontheGalaxy (https://github.com/AarontheGalaxy)
//! 🐢
//! 🐢 Handles SDP offer/answer exchange and ICE candidate signaling
//! 🐢 with PIN-based authentication for secure TV pairing.
//! 🐢 Also serves the TV receiver web application at the root path.

use crate::error::{AetherError, Result};
use crate::pairing::PinPairing;

use futures::{SinkExt, StreamExt};
use parking_lot::RwLock;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::broadcast;
use tracing::{debug, error, info, warn};
use warp::http::Response;
use warp::ws::{Message, WebSocket};
use warp::Filter;

// 🐢 Embed the TV receiver HTML at compile time
const RECEIVER_HTML: &str = include_str!("../../receiver/index.html");

/// 🐢 Signaling message types for WebRTC negotiation
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "type")]
pub enum SignalingMessage {
    /// 🐢 PIN authentication request
    #[serde(rename = "auth")]
    Auth { pin: String },

    /// 🐢 Authentication response
    #[serde(rename = "auth_result")]
    AuthResult { success: bool, message: String },

    /// 🐢 SDP offer from receiver
    #[serde(rename = "offer")]
    Offer { sdp: String },

    /// 🐢 SDP answer from sender
    #[serde(rename = "answer")]
    Answer { sdp: String },

    /// 🐢 ICE candidate for connection
    #[serde(rename = "ice")]
    IceCandidate {
        candidate: String,
        #[serde(rename = "sdpMid")]
        sdp_mid: Option<String>,
        #[serde(rename = "sdpMLineIndex")]
        sdp_mline_index: Option<u32>,
    },

    /// 🐢 Stream started notification
    #[serde(rename = "stream_start")]
    StreamStart { width: u32, height: u32, fps: u32 },

    /// 🐢 Stream stopped notification
    #[serde(rename = "stream_stop")]
    StreamStop,

    /// 🐢 Identify request (flash TV screen)
    #[serde(rename = "identify")]
    Identify,

    /// 🐢 Ping/Pong for keepalive
    #[serde(rename = "ping")]
    Ping,

    #[serde(rename = "pong")]
    Pong,

    /// 🐢 Error message
    #[serde(rename = "error")]
    Error { message: String },

    /// 🐢 Client info
    #[serde(rename = "info")]
    Info {
        client_name: String,
        client_type: String,
    },
}

/// 🐢 Connected client information
#[derive(Debug, Clone)]
pub struct ClientInfo {
    pub id: String,
    pub name: String,
    pub client_type: String,
    pub is_authenticated: bool,
    pub connected_at: std::time::Instant,
}

/// 🐢 WebSocket signaling server for WebRTC negotiation
pub struct SignalingServer {
    port: u16,
    pairing: PinPairing,
    clients: Arc<RwLock<HashMap<String, ClientInfo>>>,
    broadcast_tx: broadcast::Sender<SignalingMessage>,
    is_running: Arc<RwLock<bool>>,
}

impl SignalingServer {
    /// 🐢 Create and start a new signaling server
    pub async fn new(port: u16, pairing: PinPairing) -> Result<Self> {
        info!("🐢 Creating signaling server on port {}", port);

        let (broadcast_tx, _) = broadcast::channel(100);

        let server = Self {
            port,
            pairing,
            clients: Arc::new(RwLock::new(HashMap::new())),
            broadcast_tx,
            is_running: Arc::new(RwLock::new(false)),
        };

        // 🐢 Start the server
        server.start().await?;

        Ok(server)
    }

    /// 🐢 Start the WebSocket server
    async fn start(&self) -> Result<()> {
        *self.is_running.write() = true;

        let clients = self.clients.clone();
        let pairing = self.pairing.clone();
        let broadcast_tx = self.broadcast_tx.clone();
        let _is_running = self.is_running.clone();
        let port = self.port;

        tokio::spawn(async move {
            // 🐢 Serve the TV receiver HTML at root path
            let receiver_html = warp::path::end().map(|| {
                Response::builder()
                    .header("Content-Type", "text/html; charset=utf-8")
                    .body(RECEIVER_HTML)
                    .unwrap()
            });

            // WebSocket route
            let ws_route = warp::path("ws")
                .and(warp::ws())
                .and(warp::any().map(move || clients.clone()))
                .and(warp::any().map(move || pairing.clone()))
                .and(warp::any().map(move || broadcast_tx.clone()))
                .map(|ws: warp::ws::Ws, clients, pairing, broadcast_tx| {
                    ws.on_upgrade(move |socket| {
                        handle_connection(socket, clients, pairing, broadcast_tx)
                    })
                });

            // Health check route
            let health = warp::path("health")
                .map(|| warp::reply::json(&serde_json::json!({"status": "ok"})));

            // 🐢 CORS for web receiver
            let cors = warp::cors()
                .allow_any_origin()
                .allow_methods(vec!["GET", "POST", "OPTIONS"])
                .allow_headers(vec!["Content-Type"]);

            let routes = receiver_html.or(ws_route).or(health).with(cors);

            info!("🐢 Signaling server listening on port {}", port);
            info!("🐢 TV Receiver available at http://YOUR_IP:{}", port);
            warp::serve(routes).run(([0, 0, 0, 0], port)).await;
        });

        Ok(())
    }

    /// 🐢 Stop the signaling server
    pub fn stop(&mut self) {
        info!("🐢 Stopping signaling server");
        *self.is_running.write() = false;
    }

    /// 🐢 Get number of connected clients
    pub fn connected_clients(&self) -> usize {
        self.clients.read().len()
    }

    /// 🐢 Get list of connected clients
    pub fn get_clients(&self) -> Vec<ClientInfo> {
        self.clients.read().values().cloned().collect()
    }

    /// 🐢 Broadcast message to all authenticated clients
    pub fn broadcast(&self, message: SignalingMessage) {
        if let Err(e) = self.broadcast_tx.send(message) {
            debug!("🐢 Broadcast failed (no receivers): {:?}", e);
        }
    }

    /// 🐢 Notify clients that stream has started
    pub fn notify_stream_start(&self, width: u32, height: u32, fps: u32) {
        self.broadcast(SignalingMessage::StreamStart { width, height, fps });
    }

    /// 🐢 Notify clients that stream has stopped
    pub fn notify_stream_stop(&self) {
        self.broadcast(SignalingMessage::StreamStop);
    }
}

/// 🐢 Handle a WebSocket connection from a TV receiver
async fn handle_connection(
    ws: WebSocket,
    clients: Arc<RwLock<HashMap<String, ClientInfo>>>,
    pairing: PinPairing,
    broadcast_tx: broadcast::Sender<SignalingMessage>,
) {
    let client_id = uuid::Uuid::new_v4().to_string();
    info!("🐢 New WebSocket connection: {}", client_id);

    let (mut ws_sender, mut ws_receiver) = ws.split();
    let mut broadcast_rx = broadcast_tx.subscribe();
    let mut is_authenticated = false;

    // 🐢 Add client to list (unauthenticated initially)
    clients.write().insert(
        client_id.clone(),
        ClientInfo {
            id: client_id.clone(),
            name: "Unknown".to_string(),
            client_type: "unknown".to_string(),
            is_authenticated: false,
            connected_at: std::time::Instant::now(),
        },
    );

    // Handle incoming messages
    loop {
        tokio::select! {
            // Handle incoming WebSocket messages
            msg = ws_receiver.next() => {
                match msg {
                    Some(Ok(msg)) => {
                        if msg.is_text() {
                            let text = msg.to_str().unwrap_or("");
                            match serde_json::from_str::<SignalingMessage>(text) {
                                Ok(signal_msg) => {
                                    match handle_message(
                                        &signal_msg,
                                        &client_id,
                                        &mut is_authenticated,
                                        &clients,
                                        &pairing,
                                        &broadcast_tx,
                                    ).await {
                                        Ok(response) => {
                                            if let Some(resp) = response {
                                                let resp_text = serde_json::to_string(&resp).unwrap();
                                                if ws_sender.send(Message::text(resp_text)).await.is_err() {
                                                    break;
                                                }
                                            }
                                        }
                                        Err(e) => {
                                            error!("Error handling message: {:?}", e);
                                            let error_msg = SignalingMessage::Error {
                                                message: e.to_string()
                                            };
                                            let error_text = serde_json::to_string(&error_msg).unwrap();
                                            let _ = ws_sender.send(Message::text(error_text)).await;
                                        }
                                    }
                                }
                                Err(e) => {
                                    warn!("Failed to parse message: {:?}", e);
                                }
                            }
                        } else if msg.is_close() {
                            break;
                        }
                    }
                    Some(Err(e)) => {
                        error!("WebSocket error: {:?}", e);
                        break;
                    }
                    None => break,
                }
            }

            // Forward broadcast messages to authenticated clients
            broadcast_msg = broadcast_rx.recv() => {
                if is_authenticated {
                    if let Ok(msg) = broadcast_msg {
                        let msg_text = serde_json::to_string(&msg).unwrap();
                        if ws_sender.send(Message::text(msg_text)).await.is_err() {
                            break;
                        }
                    }
                }
            }
        }
    }

    // 🐢 Remove client on disconnect
    clients.write().remove(&client_id);
    info!("🐢 Client disconnected: {}", client_id);
}

/// 🐢 Handle a signaling message from a client
async fn handle_message(
    message: &SignalingMessage,
    client_id: &str,
    is_authenticated: &mut bool,
    clients: &Arc<RwLock<HashMap<String, ClientInfo>>>,
    pairing: &PinPairing,
    broadcast_tx: &broadcast::Sender<SignalingMessage>,
) -> Result<Option<SignalingMessage>> {
    match message {
        SignalingMessage::Auth { pin } => {
            let success = pairing.verify_pin(pin);
            *is_authenticated = success;

            // 🐢 Update client authentication status
            if let Some(client) = clients.write().get_mut(client_id) {
                client.is_authenticated = success;
            }

            let message = if success {
                info!("🐢 Client {} authenticated successfully", client_id);
                "Authentication successful".to_string()
            } else {
                warn!(
                    "🐢 Client {} failed authentication - invalid PIN",
                    client_id
                );
                "Invalid PIN".to_string()
            };

            Ok(Some(SignalingMessage::AuthResult { success, message }))
        }

        SignalingMessage::Info {
            client_name,
            client_type,
        } => {
            if let Some(client) = clients.write().get_mut(client_id) {
                client.name = client_name.clone();
                client.client_type = client_type.clone();
            }
            info!(
                "🐢 Client {} identified as {} ({})",
                client_id, client_name, client_type
            );
            Ok(None)
        }

        SignalingMessage::Offer { sdp: _ } => {
            if !*is_authenticated {
                return Err(AetherError::PairingError(
                    "🐢 Not authenticated - please enter PIN first".to_string(),
                ));
            }

            debug!("🐢 Received SDP offer from {}", client_id);

            // 🐢 In a real implementation, this would:
            // 🐢 1. Create WebRTC peer connection
            // 🐢 2. Set remote description with offer
            // 🐢 3. Create and return answer

            // 🐢 For now, broadcast to let the host handle it
            let _ = broadcast_tx.send(message.clone());
            Ok(None)
        }

        SignalingMessage::Answer { sdp: _ } => {
            if !*is_authenticated {
                return Err(AetherError::PairingError(
                    "🐢 Not authenticated".to_string(),
                ));
            }

            debug!("🐢 Received SDP answer");
            let _ = broadcast_tx.send(message.clone());
            Ok(None)
        }

        SignalingMessage::IceCandidate { .. } => {
            if !*is_authenticated {
                return Err(AetherError::PairingError(
                    "🐢 Not authenticated".to_string(),
                ));
            }

            debug!("🐢 Received ICE candidate");
            let _ = broadcast_tx.send(message.clone());
            Ok(None)
        }

        SignalingMessage::Ping => Ok(Some(SignalingMessage::Pong)),

        SignalingMessage::Identify => {
            if !*is_authenticated {
                return Err(AetherError::PairingError(
                    "🐢 Not authenticated".to_string(),
                ));
            }

            info!(
                "🐢 Identify request from {} - flashing TV screen",
                client_id
            );
            let _ = broadcast_tx.send(message.clone());
            Ok(None)
        }

        _ => Ok(None),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_message_serialization() {
        let msg = SignalingMessage::Auth {
            pin: "1234".to_string(),
        };
        let json = serde_json::to_string(&msg).unwrap();
        assert!(json.contains("auth"));
        assert!(json.contains("1234"));
    }
}
