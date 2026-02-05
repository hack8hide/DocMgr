<?php
include_once 'config.php';
include_once 'headers.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $user_id = $_GET['user_id'] ?? null;
    $doc_id = $_GET['id'] ?? null;

    if ($doc_id) {
        try {
            // Fetch single document
            $stmt = $conn->prepare("SELECT id, user_id, name, description, keywords, file_path, is_public, type_id, created_at FROM documents WHERE id = ?");
            $stmt->execute([$doc_id]);
            $document = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($document) {
                // Check permissions: Either public or owned by user
                if ($document['is_public'] || ($user_id && $document['user_id'] == $user_id)) {
                     echo json_encode($document);
                } else {
                     http_response_code(403);
                     echo json_encode(["message" => "Access denied"]);
                }
            } else {
                http_response_code(404);
                echo json_encode(["message" => "Document not found"]);
            }
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["message" => "Database error: " . $e->getMessage()]);
        }
    } else if ($user_id) {
        try {
            $stmt = $conn->prepare("SELECT id, name, description, keywords, file_path, is_public, type_id, created_at FROM documents WHERE user_id = ? ORDER BY created_at DESC");
            $stmt->execute([$user_id]);
            $documents = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            echo json_encode($documents);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["message" => "Database error: " . $e->getMessage()]);
        }
    } else {
        http_response_code(400);
        echo json_encode(["message" => "Missing user_id or id"]);
    }
}

?>
