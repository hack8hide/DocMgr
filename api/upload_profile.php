<?php
include_once 'headers.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (isset($_FILES['file'])) {
        $target_dir = "uploads/profiles/";
        if (!file_exists($target_dir)) {
            mkdir($target_dir, 0777, true);
        }
        
        $file_name = uniqid() . '_profile_' . basename($_FILES["file"]["name"]);
        $target_file = $target_dir . $file_name;
        
        // validate image
        $check = getimagesize($_FILES["file"]["tmp_name"]);
        if($check === false) {
             http_response_code(400);
             echo json_encode(["message" => "File is not an image."]);
             exit;
        }

        if (move_uploaded_file($_FILES["file"]["tmp_name"], $target_file)) {
            echo json_encode(["status" => "success", "url" => $target_file]);
        } else {
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "Error uploading file"]);
        }
    } else {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "No file sent"]);
    }
}
?>
