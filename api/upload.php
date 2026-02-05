<?php
include_once 'config.php';
include_once 'headers.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $user_id = $_POST['user_id'] ?? null;
    $name = $_POST['name'] ?? 'Untitled';
    $description = $_POST['description'] ?? '';
    $keywords = $_POST['keywords'] ?? '';
    $is_public = isset($_POST['is_public']) && $_POST['is_public'] === 'true' ? 1 : 0;
    
    if (isset($_FILES['file']) && $user_id) {
        $sub_dir = $is_public ? "public/" : "private/";
        $target_dir = "uploads/" . $sub_dir;
        
        if (!file_exists($target_dir)) {
            mkdir($target_dir, 0777, true);
        }
        
        $clean_name = preg_replace('/[^a-zA-Z0-9_\-.]/', '_', basename($_FILES["file"]["name"]));
        $file_name = uniqid() . '_' . $clean_name;
        $target_file = $target_dir . $file_name;
        
        if (move_uploaded_file($_FILES["file"]["tmp_name"], $target_file)) {
            try {
                // Insert into DB
                $stmt = $conn->prepare("INSERT INTO documents (user_id, name, description, keywords, file_path, is_public) VALUES (?, ?, ?, ?, ?, ?)");
                $stmt->execute([$user_id, $name, $description, $keywords, $target_file, $is_public]);
                
                echo json_encode([
                    "status" => "success", 
                    "message" => "File uploaded and saved", 
                    "path" => $target_file, 
                    "id" => $conn->lastInsertId()
                ]);
            } catch (PDOException $e) {
                http_response_code(500);
                echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
            }
        } else {
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "Error moving uploaded file"]);
        }
    } else {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Missing file or user_id"]);
    }
}
?>