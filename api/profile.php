<?php
include_once 'headers.php';
include_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    
    // Check if profile exists, if not create, else update
    // Assuming user_id is passed (in real app, extract from JWT)
    if(empty($data->user_id)) {
        http_response_code(400);
        echo json_encode(["message" => "User ID required"]);
        exit;
    }

    $sql = "INSERT INTO user_profiles (user_id, photo_url, phone, address, job_info) 
            VALUES (:uid, :photo, :phone, :addr, :job)
            ON DUPLICATE KEY UPDATE 
            photo_url=:photo, phone=:phone, address=:addr, job_info=:job";
            
    $stmt = $conn->prepare($sql);
    $stmt->bindParam(':uid', $data->user_id);
    $stmt->bindParam(':photo', $data->photo_url);
    $stmt->bindParam(':phone', $data->phone);
    $stmt->bindParam(':addr', $data->address);
    $stmt->bindParam(':job', $data->job_info);

    if($stmt->execute()){
         echo json_encode(["message" => "Profile updated"]);
    } else {
         http_response_code(503);
         echo json_encode(["message" => "Unable to update profile"]);
    }
} elseif ($method === 'GET') {
    $user_id = isset($_GET['user_id']) ? $_GET['user_id'] : die();

    $sql = "SELECT * FROM user_profiles WHERE user_id = :uid";
    $stmt = $conn->prepare($sql);
    $stmt->bindParam(':uid', $user_id);
    $stmt->execute();
    
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if($row){
        echo json_encode($row);
    } else {
        echo json_encode(new stdClass());
    }
}
?>