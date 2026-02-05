<?php
include_once 'config.php';

// Allow CORS if needed (for development, usually)
header("Access-Control-Allow-Origin: *");

$doc_id = $_GET['id'] ?? null;
$user_id = $_GET['user_id'] ?? null; // In real app, use session/token

if (!$doc_id) {
    http_response_code(400);
    die("Missing document ID");
}

try {
    $stmt = $conn->prepare("SELECT user_id, file_path, is_public, name, type_id FROM documents WHERE id = ?");
    $stmt->execute([$doc_id]);
    $doc = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$doc) {
        http_response_code(404);
        die("Document not found");
    }

    // Auth check
    // If private (is_public == 0) and user_id doesn't match, deny
    if ($doc['is_public'] == 0) {
        if (!$user_id || $doc['user_id'] != $user_id) {
            http_response_code(403);
            die("Access denied");
        }
    }

    $file_path = $doc['file_path']; // This is relative path e.g. "uploads/private/..."

    if (file_exists($file_path)) {
        // Determine mime type
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mime_type = finfo_file($finfo, $file_path);
        finfo_close($finfo);

        // Set headers
        header("Content-Type: " . $mime_type);
        header("Content-Length: " . filesize($file_path));
        // header("Content-Disposition: inline; filename=\"" . basename($doc['name']) . "\""); // Inline for preview

        // Read file
        readfile($file_path);
    } else {
        http_response_code(404);
        echo "File not found on server.";
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo "Database error";
}
?>
